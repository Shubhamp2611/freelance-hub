# FreelanceHub — Specification

## 1. Problem and users
Small clients struggle to find freelancers, and freelancers struggle to find genuine, relevant work. FreelanceHub is a lightweight marketplace where **clients** post jobs and **freelancers** browse, search and apply with a proposal. Clients review applicants and accept or reject them.

Roles: `client`, `freelancer` (chosen at registration, cannot be changed).

## 2. Scope
**In:** auth with roles, job CRUD, job search/filter/pagination, applications, accept/reject, job milestones & simulated payment release, validation, error handling, tests, seed data.
**Out (do not build):** real payment gateways (Stripe/Razorpay), chat, file uploads, admin panel, email, reviews, profile pages, refresh tokens.

## 3. Tech stack
- MongoDB (Atlas free tier or local) with Mongoose 8
- Express 4, Node 20+ (CommonJS)
- Libraries (server): express, mongoose, dotenv, cors, helmet, morgan, bcryptjs, jsonwebtoken, zod. Dev: nodemon, jest, supertest, mongodb-memory-server
- React 18 + Vite, react-router-dom 6, axios. Plain CSS.

## 4. Folder structure
```
freelance-hub/
  AGENTS.md  README.md  .gitignore
  spec/  SPEC.md  TASKS.md
  docs/  EXPLAINER.md  CODE0_LOG.md  TESTING.md
  server/
    package.json  .env.example
    src/
      app.js            # express app: middleware + routes (no listen)
      server.js         # connects DB, starts listening
      config/  db.js  env.js
      models/  User.js  Job.js  Application.js
      middleware/  auth.js  requireRole.js  validate.js  notFound.js  errorHandler.js
      validators/  auth.schema.js  job.schema.js  application.schema.js
      controllers/  auth.controller.js  job.controller.js  application.controller.js
      routes/  auth.routes.js  job.routes.js  application.routes.js
      utils/  ApiError.js  asyncHandler.js
    seed/  seed.js
    tests/  setup.js  auth.test.js  jobs.test.js  applications.test.js
  client/
    package.json  vite.config.js  index.html  .env.example
    src/
      main.jsx  App.jsx  styles.css
      api/client.js
      context/AuthContext.jsx
      components/  Navbar.jsx  ProtectedRoute.jsx  JobCard.jsx  Loader.jsx  ErrorMessage.jsx
      pages/  Login.jsx  Register.jsx  Jobs.jsx  JobDetail.jsx  PostJob.jsx  EditJob.jsx
              MyJobs.jsx  JobApplicants.jsx  MyApplications.jsx  NotFound.jsx
```

## 5. Data models
**User**: `name` (string, 2-50, required) | `email` (unique, lowercase, valid) | `password` (hashed, `select:false`) | `role` (`client`|`freelancer`) | timestamps.

**Job**: `title` (5-100) | `description` (20-2000) | `budget` (number, >= 1) | `skills` (array of strings, max 10, each 1-30) | `status` (`open`|`closed`, default `open`) | `client` (ref User) | timestamps. Text index on `title` + `description`.

**Application**: `job` (ref Job) | `freelancer` (ref User) | `proposal` (20-1000) | `bidAmount` (number, >= 1) | `status` (`pending`|`accepted`|`rejected`, default `pending`) | timestamps. **Unique compound index** on (`job`, `freelancer`).

## 6. API contract
Base path `/api`. Auth via header `Authorization: Bearer <jwt>` (JWT expires in 7 days, payload: user id and role).

Success shape: `{ "success": true, "data": ... }` (lists add `"pagination": { page, limit, total, pages }`).
Error shape: `{ "success": false, "message": "...", "errors": [ { "field": "...", "message": "..." } ] }` (`errors` only for validation).

| Method | Path | Access | Purpose | Success |
|---|---|---|---|---|
| GET | /health | public | service check | 200 |
| POST | /auth/register | public | body: name, email, password (min 8), role | 201 `{user, token}` |
| POST | /auth/login | public | body: email, password | 200 `{user, token}` |
| GET | /auth/me | any logged-in | current user | 200 |
| GET | /jobs | public | query: `search`, `skill`, `minBudget`, `maxBudget`, `status` (default open), `page` (1), `limit` (10, max 50), newest first | 200 |
| GET | /jobs/mine | client | jobs posted by me | 200 |
| GET | /jobs/:id | public | one job with client name | 200 |
| POST | /jobs | client | create job | 201 |
| PUT | /jobs/:id | owner client | update (only while open) | 200 |
| DELETE | /jobs/:id | owner client | delete job and its applications | 200 |
| POST | /jobs/:id/applications | freelancer | apply: proposal, bidAmount | 201 |
| GET | /jobs/:id/applications | owner client | list applicants (with freelancer name/email) | 200 |
| GET | /applications/mine | freelancer | my applications with job title/status | 200 |
| PATCH | /applications/:id/status | owner client of the job | body: status `accepted`|`rejected` | 200 |

Note: define `/jobs/mine` BEFORE `/jobs/:id` in the router.

## 7. Business rules
1. Only clients create/edit/delete jobs. Only freelancers apply.
2. A freelancer can apply once per job (duplicate -> 409). Cannot apply to a closed job (400). 
3. Only the job's owner can edit/delete the job, view its applicants, or change application status (others -> 403).
4. Accepting an application: that application becomes `accepted`, the job becomes `closed`, other `pending` applications for that job become `rejected`. Rejecting just sets `rejected`. An already-decided application cannot be changed (400).
5. Closed jobs are hidden from the default listing but still viewable by id.
6. Pagination: page >= 1, limit 1-50.

## 8. Validation (zod, applied through `validate` middleware)
Validate body/query/params per the model limits above. Trim strings. Email format. Password min 8 with at least one letter and one number. `skills` accepted as array of strings. IDs must be valid Mongo ObjectIds (invalid -> 400).

## 9. Error handling
Central `errorHandler` middleware maps:
- `ApiError(status, message)` -> that status
- zod error -> 400 with `errors[]`
- Mongoose `ValidationError` -> 400; `CastError` -> 400; duplicate key (code 11000) -> 409
- `JsonWebTokenError` / `TokenExpiredError` -> 401
- anything else -> 500 with generic message (log details server-side, never leak stack traces in production)
`notFound` middleware returns 404 for unknown routes.

## 10. Frontend
Routes: `/` (Jobs), `/jobs/:id`, `/login`, `/register`, protected: `/post-job` (client), `/jobs/:id/edit` (client), `/my-jobs` (client), `/my-jobs/:id/applicants` (client), `/my-applications` (freelancer), `*` NotFound.
- `AuthContext` holds user and token (token in localStorage; document the XSS trade-off in README limitations). axios instance adds the token; a 401 response logs the user out.
- Every data page shows a loading state, an error state and an empty state. Forms show field-level validation messages from the API.
- Navbar changes by role. Buttons disabled while submitting.
- Simple, clean, responsive layout (CSS grid/flex). No UI library.

## 11. Environment variables
Server `.env.example`: `PORT=5000`, `MONGODB_URI=`, `JWT_SECRET=`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=http://localhost:5173`, `NODE_ENV=development`.
Client `.env.example`: `VITE_API_URL=http://localhost:5000/api`.

## 12. Acceptance checklist (all must pass before final submit)
- [ ] Register/login for both roles; wrong password -> 401; duplicate email -> 409
- [ ] Client creates, edits, deletes a job; freelancer cannot (403)
- [ ] Search, skill filter, budget filter, pagination work
- [ ] Freelancer applies once; second attempt -> 409; closed job -> 400
- [ ] Client sees applicants; accepting closes the job and rejects others
- [ ] Another client cannot see applicants or change statuses (403)
- [ ] Invalid input returns field-level errors; invalid ObjectId -> 400; unknown route -> 404
- [ ] `npm test` passes in `server/`
- [ ] Fresh clone + README steps run successfully
- [ ] README has all sections required by the assessment email

## 13. Known limitations to document honestly
No refresh tokens, no rate limiting, token in localStorage, no email verification, no image uploads, no real-time updates, basic search only (Mongo text index), limited frontend tests.
