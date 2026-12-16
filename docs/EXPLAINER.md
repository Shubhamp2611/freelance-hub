# EXPLAINER — how FreelanceHub works, file by file

Goal: after reading this you can explain any file, any request, and any decision in an interview. The agent fills this in as it builds. Read each section before moving to the next gate.

## 1. Big picture
```
Browser (React) --axios--> Express app --> middleware chain --> controller --> Mongoose model --> MongoDB
                                  ^                                 |
                                  +---- errorHandler <--------------+
```

## 2. Spring Boot -> MERN mapping (use this to think in familiar terms)
| Spring Boot | This project |
|---|---|
| @RestController | `routes/` + `controllers/` |
| @Service | logic inside controllers (kept thin) or helpers in `utils/` |
| JPA Entity + Repository | Mongoose model in `models/` |
| @Valid + DTO | zod schema in `validators/` + `validate` middleware |
| @ControllerAdvice | `middleware/errorHandler.js` |
| Spring Security filter / JWT filter | `middleware/auth.js`, `requireRole.js` |
| application.properties | `.env` + `config/env.js` |
| JUnit + MockMvc | Jest + Supertest |

## 3. Request lifecycles (agent: complete these with real file and function names)
- **Register / login**: `POST /api/auth/register` or `/login` -> `auth.routes.js` -> `validate(registerSchema|loginSchema)` -> `auth.controller.js` (`register` / `login`) -> `User` model (`pre('save')` hashes password / `comparePassword` checks hash) -> `signToken` returns `{ user, token }` without `password`.
- **Post a job (client)**: `POST /api/jobs` -> `job.routes.js` -> `auth` (verifies JWT, sets `req.user`) -> `requireRole('client')` -> `validate(createJobSchema)` -> `job.controller.js` (`createJob`) -> `Job.create` -> `201 { success: true, data: job }`.
- **Apply to a job (freelancer)**: `POST /api/jobs/:id/applications` -> `job.routes.js` -> `auth` -> `requireRole('freelancer')` -> `validate(applyToJobSchema)` -> `application.controller.js` (`applyToJob`) -> checks `Job.findById` (404) & `job.status === 'open'` (400) -> `Application.create` (unique index `{ job, freelancer }` triggers `11000` -> `errorHandler` 409) -> `201`.
- **Accept an applicant (client)**: `PATCH /api/applications/:id/status` -> `application.routes.js` -> `auth` -> `requireRole('client')` -> `validate(updateApplicationStatusSchema)` -> `application.controller.js` (`updateApplicationStatus`) -> `findOwnedJob` (404/403) -> checks `application.status === 'pending'` (400) -> sets `accepted`, closes `Job`, bulk-rejects other `pending` applications for that job.

## 4. Per-file notes
Agent: add one block per file using this template.

### .gitignore
- Purpose: Prevents `node_modules/`, `.env`, `dist/`, `coverage/`, and `.DS_Store` from being committed to git.
- Key parts: Ignore patterns for dependencies, secrets, and build output.
- Connects to: Git version control across the whole repository.
- Why it is written this way: Keeps secrets (`.env`) and generated/heavy folders out of the repo.
- Check yourself: Why is `.env` ignored while `.env.example` is committed?

### server/package.json
- Purpose: Defines the backend Node/Express package, scripts (`start`, `dev`, `seed`, `test`), and dependencies from SPEC section 3.
- Key parts: CommonJS entry `src/server.js`, runtime deps (`express`, `mongoose`, `zod`, `jsonwebtoken`, `bcryptjs`, etc.), dev deps (`nodemon`, `jest`, `supertest`, `mongodb-memory-server`).
- Connects to: `server/src/server.js`, `server/seed/seed.js`, `server/tests/`.
- Why it is written this way: Matches SPEC section 3 exactly without extra libraries.
- Check yourself: What is the difference between `dependencies` and `devDependencies` here?

### client/package.json & client/vite.config.js
- Purpose: Defines the React 18 + Vite frontend package and dev server configuration on port 5173.
- Key parts: ES module setup (`"type": "module"`), `react`, `react-dom`, `react-router-dom`, `axios`, and `@vitejs/plugin-react`.
- Connects to: `client/index.html`, `client/src/main.jsx`.
- Why it is written this way: Vite gives fast HMR and ES module support out of the box without CRA bloat.
- Check yourself: Why does `client/package.json` use `"type": "module"` while `server/package.json` uses CommonJS?

```
### path/to/file.js
- Purpose: one sentence
- Key parts: functions/exports and what each does
- Connects to: files that call it / that it calls
- Why it is written this way: the design choice
- Check yourself: 2 questions you should be able to answer
```

### server/src/config/env.js
- Purpose: Loads `.env` via `dotenv` and exports typed/defaulted configuration values.
- Key parts: `env` object with `port`, `mongodbUri`, `jwtSecret`, `jwtExpiresIn`, `clientUrl`, `nodeEnv`.
- Connects to: `server/src/config/db.js`, `server/src/app.js`, `server/src/server.js`.
- Why it is written this way: Centralizes `process.env` reads so missing or defaulted config is handled in one place rather than scattered across files.
- Check yourself: Why shouldn't `env.js` throw at import time if `MONGODB_URI` is missing?

### server/src/config/db.js
- Purpose: Connects Mongoose to MongoDB using `env.mongodbUri`.
- Key parts: `connectDB()` async function that validates `env.mongodbUri` and calls `mongoose.connect`.
- Connects to: `server/src/config/env.js`, called by `server/src/server.js`.
- Why it is written this way: Isolates database connection logic so tests can connect to `mongodb-memory-server` instead of `server.js`.
- Check yourself: What happens if `MONGODB_URI` is empty when `connectDB()` is called?

### server/src/app.js
- Purpose: Configures the Express application (security headers, CORS, logging, JSON parsing, and routes) without starting the HTTP listener.
- Key parts: `helmet()`, `cors({ origin: env.clientUrl })`, `morgan('dev')` (skipped in `test`), `express.json()`, and `GET /api/health`.
- Connects to: `server/src/config/env.js`, imported by `server/src/server.js` and Supertest in `server/tests/`.
- Why it is written this way: Separating `app.js` from `server.js` lets Supertest import `app` directly without binding a port or connecting to the production DB.
- Check yourself: Why is `morgan` disabled when `NODE_ENV === 'test'`?

### server/src/server.js
- Purpose: Application entry point that connects to MongoDB and starts listening on `env.port`.
- Key parts: `startServer()` calls `await connectDB()` before `app.listen(...)`, exiting with code 1 on failure.
- Connects to: `server/src/app.js`, `server/src/config/db.js`, `server/src/config/env.js`.
- Why it is written this way: Ensures the server does not accept requests before the database is ready.
- Check yourself: Why do we `await connectDB()` before calling `app.listen()`?

### server/src/utils/ApiError.js
- Purpose: Custom Error subclass carrying an HTTP `statusCode` and optional field-level `errors` array.
- Key parts: `ApiError(statusCode, message, errors)` constructor with `Error.captureStackTrace`.
- Connects to: Controllers, `middleware/notFound.js`, `middleware/auth.js`, and `middleware/errorHandler.js`.
- Why it is written this way: Lets controllers/middleware throw or pass `next(new ApiError(403, '...'))` without duplicating response formatting.
- Check yourself: Why extend `Error` instead of throwing plain `{ status, message }` objects?

### server/src/utils/asyncHandler.js
- Purpose: Wraps async Express route handlers so rejected promises are forwarded to `next(err)`.
- Key parts: `asyncHandler(fn)` returning `(req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)`.
- Connects to: All async controller functions in `server/src/controllers/`.
- Why it is written this way: Express 4 does not catch rejected promises from `async` handlers automatically.
- Check yourself: What happens in Express 4 if an `async` controller throws without `asyncHandler`?

### server/src/middleware/notFound.js
- Purpose: Catches requests that matched no route and forwards a 404 `ApiError` to `errorHandler`.
- Key parts: `notFound(req, res, next)` calling `next(new ApiError(404, ...))`.
- Connects to: Mounted in `server/src/app.js` after all routes and before `errorHandler`.
- Why it is written this way: Ensures 404 responses use the same JSON error shape as every other error.
- Check yourself: Why must `notFound` be registered after all API routes?

### server/src/middleware/errorHandler.js
- Purpose: Central Express error middleware converting known error types into the standard JSON error shape.
- Key parts: Maps `ApiError`, `ZodError`, Mongoose `ValidationError`/`CastError`, Mongo `11000` duplicate key, JWT errors, and unknown 500s.
- Connects to: Mounted last in `server/src/app.js` (4-arg `(err, req, res, next)` signature).
- Why it is written this way: Keeps controllers free of `try/catch` boilerplate and prevents stack-trace leaks.
- Check yourself: Why does Express require 4 parameters `(err, req, res, next)` on `errorHandler`?

### server/src/models/User.js
- Purpose: Defines the Mongoose `User` schema with bcrypt password hashing and password comparison.
- Key parts: `name`, unique lowercase `email`, `password` (`select: false`), `role` (`client`|`freelancer`), pre-save hash hook, `comparePassword` method.
- Connects to: `controllers/auth.controller.js`, `middleware/auth.js`, and referenced by `Job` and `Application`.
- Why it is written this way: `select: false` prevents password hashes from leaking in normal queries; `.select('+password')` opts in only during login.
- Check yourself: Why do we check `if (!this.isModified('password'))` in the pre-save hook?

### server/src/middleware/validate.js
- Purpose: Runs Zod schemas on `req.params`, `req.query`, and `req.body` and forwards validation errors to `errorHandler`.
- Key parts: `validate(schemas)` factory returning Express middleware.
- Connects to: `validators/*.schema.js`, route definitions in `routes/`, and `middleware/errorHandler.js`.
- Why it is written this way: Centralizes request parsing/trimming so controllers receive already-validated data.
- Check yourself: How does a Zod failure reach the client in the standard `{ success: false, message, errors }` shape?

### server/src/validators/auth.schema.js
- Purpose: Defines Zod schemas for `register` (name, email, password complexity, role) and `login`.
- Key parts: `registerSchema`, `loginSchema`.
- Connects to: `routes/auth.routes.js` via `validate`.
- Why it is written this way: Keeps input rules declarative and separate from controller logic.
- Check yourself: Why does `registerSchema` enforce at least one letter and one number in `password`?

### server/src/middleware/auth.js & requireRole.js
- Purpose: `auth` verifies the `Bearer` JWT and attaches `req.user`; `requireRole` restricts routes by user role.
- Key parts: `auth` extracts token, calls `jwt.verify`, loads `User`; `requireRole(...roles)` checks `req.user.role` (403 on mismatch).
- Connects to: Protected routes in `auth.routes.js`, `job.routes.js`, `application.routes.js`.
- Why it is written this way: Separates authentication (who you are, 401) from authorization (what role you have, 403).
- Check yourself: What is the difference between HTTP 401 and HTTP 403 here?

### server/src/controllers/auth.controller.js & routes/auth.routes.js
- Purpose: Implements `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`.
- Key parts: `signToken`, `formatUser` (strips password), `register` (201), `login` (200), `me` (200).
- Connects to: `models/User.js`, `config/env.js`, mounted at `/api/auth` in `app.js`.
- Why it is written this way: Thin controller using `asyncHandler` and `ApiError`; `formatUser` guarantees password is never serialized.
- Check yourself: Why does `login` return the same generic message for both unknown email and wrong password?

### server/src/models/Job.js
- Purpose: Defines the Mongoose `Job` schema with a text index on `title` and `description`.
- Key parts: `title`, `description`, `budget`, `skills` (max 10 items), `status` (`open`|`closed`), `client` ref to `User`, text index.
- Connects to: `controllers/job.controller.js`, referenced by `Application`.
- Why it is written this way: Text index enables MongoDB `$text` search without an external search engine.
- Check yourself: Why is `status` indexed/filtered to `'open'` by default in `GET /api/jobs`?

### server/src/validators/job.schema.js
- Purpose: Zod validation schemas for job creation, updates, ID params, and list query filters/pagination.
- Key parts: `objectId` regex validator, `createJobSchema`, `updateJobSchema`, `jobIdParamSchema`, `listJobsSchema`.
- Connects to: `routes/job.routes.js` via `validate`.
- Why it is written this way: `z.coerce.number()` converts query string numbers (`page`, `limit`, `minBudget`, `maxBudget`) and rejects invalid ObjectIds with 400.
- Check yourself: What status code does an invalid Mongo ObjectId in `:id` return, and why?

### server/src/controllers/job.controller.js & routes/job.routes.js
- Purpose: Implements job listing (search, skill/budget filters, pagination), client's own jobs, detail, create, owner-only update (open only), and delete.
- Key parts: `listJobs`, `getMyJobs`, `getJob`, `createJob`, `updateJob`, `deleteJob`. `/mine` is defined before `/:id`.
- Connects to: `models/Job.js`, `middleware/auth.js`, `middleware/requireRole.js`, mounted at `/api/jobs` in `app.js`.
- Why it is written this way: `/mine` must precede `/:id` so Express does not treat `"mine"` as a job ID and fail ObjectId validation.
- Check yourself: What happens if `/jobs/:id` is registered before `/jobs/mine`?

### server/src/models/Application.js
- Purpose: Defines the Mongoose `Application` schema linking a freelancer's proposal and bid to a job.
- Key parts: `job` ref `Job`, `freelancer` ref `User`, `proposal` (20-1000), `bidAmount` (>= 1), `status` (`pending`|`accepted`|`rejected`), unique compound index `{ job: 1, freelancer: 1 }`.
- Connects to: `controllers/application.controller.js`, `controllers/job.controller.js` (cascade delete).
- Why it is written this way: A database-level unique index prevents race-condition duplicate applications; `errorHandler` maps `11000` to `409`.
- Check yourself: Why is a unique compound index safer than only checking `Application.findOne(...)` in code?

### server/src/validators/application.schema.js & controllers/application.controller.js
- Purpose: Validates application input and handles `POST /api/jobs/:id/applications`.
- Key parts: `applyToJobSchema` (ObjectId param + proposal/bidAmount), `applyToJob` checks job exists (404) and is open (400), then creates the application.
- Connects to: `routes/job.routes.js`, `models/Job.js`, `models/Application.js`.
- Why it is written this way: Keeps duplicate-check error handling in `errorHandler` instead of duplicating `try/catch` in the controller.
- Check yourself: What HTTP status codes can `POST /api/jobs/:id/applications` return and why?

### server/src/routes/application.routes.js & updated application.controller.js
- Purpose: Manages viewing job applicants (owner client), viewing own applications (freelancer), and accepting/rejecting applications.
- Key parts: `getJobApplications`, `getMyApplications`, `updateApplicationStatus` (accept closes job and rejects other pending applications; already-decided returns 400).
- Connects to: `models/Application.js`, `models/Job.js`, `routes/job.routes.js`, mounted at `/api/applications` in `app.js`.
- Why it is written this way: Enforces job ownership (`job.client === req.user._id`) on both viewing applicants and changing status, and keeps state transitions consistent.
- Check yourself: Why do we check `application.status !== 'pending'` before allowing accept/reject?

### server/seed/seed.js
- Purpose: Populates MongoDB with demo data (2 clients, 3 freelancers, 8 jobs, 5 applications) idempotently.
- Key parts: Clears `Application`, `Job`, `User` first; uses `User.create` so the bcrypt pre-save hook hashes passwords; prints demo logins.
- Connects to: `config/db.js`, `models/User.js`, `models/Job.js`, `models/Application.js`.
- Why it is written this way: `User.create` triggers Mongoose `pre('save')` hooks (unlike `insertMany`), and clearing first makes `npm run seed` safe to re-run.
- Check yourself: Why would `User.insertMany` break login for seeded users?

### server/tests/setup.js
- Purpose: Manages an in-memory MongoDB instance (`mongodb-memory-server`) for isolated Jest integration tests.
- Key parts: `beforeAll` starts MongoMemoryServer and connects Mongoose; `afterEach` clears all collections; `afterAll` disconnects and stops MongoMemoryServer.
- Connects to: Required by `tests/health.test.js`, `tests/auth.test.js`, `tests/jobs.test.js`, `tests/applications.test.js`.
- Why it is written this way: Tests run fast and deterministically without touching a live Atlas/local database.
- Check yourself: Why do we clear collections in `afterEach` instead of restarting MongoMemoryServer before every test?

### server/tests/auth.test.js & server/tests/jobs.test.js
- Purpose: Integration test suites covering authentication and job CRUD/search/ownership endpoints.
- Key parts: Tests register/login/me, 409 duplicate email, 400 validation, 401 unauthorized, 403 role/owner checks, search/filters/pagination, closed-job rules, and cascade deletion.
- Connects to: `tests/setup.js`, `src/app.js`, `src/models/Job.js`, `src/models/Application.js`.
- Why it is written this way: Uses Supertest against `app` directly (no bound port) with `setup.js` managing the in-memory DB.
- Check yourself: Why did `tests/setup.js` need to set `JWT_SECRET` at module top-level instead of inside `beforeAll`?

### server/tests/applications.test.js
- Purpose: Integration test suite covering applying to jobs, duplicate/closed-job rules, owner applicant views, freelancer `/mine`, and accept/reject state transitions.
- Key parts: Tests `POST /api/jobs/:id/applications`, `GET /api/jobs/:id/applications`, `GET /api/applications/mine`, `PATCH /api/applications/:id/status`.
- Connects to: `tests/setup.js`, `src/app.js`, `src/models/Job.js`, `src/models/Application.js`.
- Why it is written this way: Calls `await Application.init()` in `beforeEach` so the unique compound index `{ job: 1, freelancer: 1 }` is active before duplicate-key tests run.
- Check yourself: Why might a duplicate-key test fail to return 409 if `Application.init()` hasn't finished creating indexes?

### client/src/api/client.js
- Purpose: Configures the shared Axios instance with `Bearer` token injection, 401 auto-logout, and field-error extraction.
- Key parts: `api` instance, request interceptor (`Authorization`), response interceptor (401 -> `onUnauthorized`), `getApiError(err)`.
- Connects to: `context/AuthContext.jsx` and all data-fetching pages.
- Why it is written this way: Centralizes auth headers and API error parsing so every page handles validation errors uniformly.
- Check yourself: How does a 401 response from the backend log the user out in React?

### client/src/context/AuthContext.jsx & components/ProtectedRoute.jsx
- Purpose: Manages global auth state (`user`, `token`, `loading`, `login`, `register`, `logout`) and guards role-restricted routes.
- Key parts: `AuthProvider` hydrates user via `/auth/me` on mount; `ProtectedRoute` redirects unauthenticated or wrong-role users.
- Connects to: `App.jsx`, `Navbar.jsx`, `Login.jsx`, `Register.jsx`.
- Why it is written this way: Prevents flashing protected pages before `/auth/me` resolves by checking `loading` first.
- Check yourself: What is the security trade-off of storing the JWT in `localStorage`?

### client/src/pages/Login.jsx & Register.jsx
- Purpose: Controlled login and registration forms with role selection, field-level API validation errors, and post-auth redirects.
- Key parts: Calls `login` / `register` from `useAuth()`, maps validation errors via `getApiError`, disables submit while `submitting`.
- Connects to: `context/AuthContext.jsx`, `api/client.js`, `components/ErrorMessage.jsx`.
- Why it is written this way: Redirects clients to `/my-jobs` and freelancers to `/` so each role lands on its primary workspace.
- Check yourself: How are Zod field errors from the server displayed under each input?

### client/src/components/JobCard.jsx, pages/Jobs.jsx & pages/JobDetail.jsx
- Purpose: Provides the public job marketplace listing with search/skill/budget filters, pagination, and job detail view with freelancer application form.
- Key parts: `Jobs` queries `/api/jobs` with query params; `JobCard` displays summary & skills; `JobDetail` loads `/api/jobs/:id` and submits `POST /api/jobs/:id/applications`.
- Connects to: `api/client.js`, `context/AuthContext.jsx`, `Loader.jsx`, `ErrorMessage.jsx`.
- Why it is written this way: Separating `filters` (input state) from `applied` (query state) avoids firing an API request on every keystroke.
- Check yourself: Why is the apply form only shown when `user?.role === 'freelancer' && job.status === 'open'`?

### client/src/pages/PostJob.jsx, EditJob.jsx, MyJobs.jsx & JobApplicants.jsx
- Purpose: Client-only workspace to create jobs, edit open jobs, delete jobs, and accept/reject applicants.
- Key parts: `PostJob`/`EditJob` parse comma-separated skills and display field-level errors; `MyJobs` confirms deletions; `JobApplicants` calls `PATCH /applications/:id/status` and refreshes.
- Connects to: `ProtectedRoute.jsx`, `api/client.js`, `Loader.jsx`, `ErrorMessage.jsx`.
- Why it is written this way: Refetching `JobApplicants` after accepting automatically reflects the rejected status of all other pending applicants.
- Check yourself: Why is the Edit button hidden on closed jobs in `MyJobs.jsx`?

### client/src/pages/MyApplications.jsx & NotFound.jsx
- Purpose: Shows a freelancer's submitted applications with job/application status badges, and renders a 404 fallback for unknown routes.
- Key parts: `MyApplications` fetches `/api/applications/mine` with loading/error/empty states; `NotFound` links back to `/`.
- Connects to: `App.jsx`, `ProtectedRoute.jsx`, `api/client.js`.
- Why it is written this way: Guards `app.job` in case a job was deleted, and keeps all routes in `App.jsx` clean with no placeholder components left.
- Check yourself: What happens when a user visits an unknown route like `/random`?

### server/src/utils/ownership.js & server/src/utils/pagination.js
- Purpose: Extracts repeated job-ownership checks (`findOwnedJob`) and pagination math (`getPagination`, `formatPagination`) out of controllers.
- Key parts: `findOwnedJob(jobId, userId, message)` throws 404/403; `getPagination(page, limit)` and `formatPagination(page, limit, total)`.
- Connects to: `controllers/job.controller.js`, `controllers/application.controller.js`.
- Why it is written this way: Eliminates duplicated 404/403 boilerplate across 4 controller handlers without changing API behavior.
- Check yourself: Which 4 endpoints call `findOwnedJob`?

### server/src/models/Milestone.js, milestone.controller.js & routes/milestone.routes.js
- Purpose: Adds project milestones (task checklist) and simulated payment release for accepted jobs.
- Key parts: `getJobMilestones` (owner client or accepted freelancer only), `createMilestone` (owner client after accepting a freelancer), `completeMilestone` (accepted freelancer marks `pending` -> `completed`), `payMilestone` (owner client releases simulated payment `completed` -> `paid`).
- Connects to: `models/Job.js`, `models/Application.js`, `utils/ownership.js`, `routes/job.routes.js`, `app.js`.
- Why it is written this way: Enforces strict state transitions (`pending -> completed -> paid`) and dual-role authorization so neither party can bypass the other.
- Check yourself: Why does `createMilestone` require an accepted application on the job first?

### client/src/pages/JobMilestones.jsx
- Purpose: Renders the milestone task checklist and simulated payment summary (`Total`, `Paid`, `Remaining`) for a job's client or accepted freelancer.
- Key parts: Client form to add milestones, `Mark Completed` action for freelancers, `Release Payment` action for clients.
- Connects to: `MyJobs.jsx`, `MyApplications.jsx`, `App.jsx`, `api/client.js`.
- Why it is written this way: Shares one route `/jobs/:id/milestones` with role-specific action buttons while the backend enforces ownership.
- Check yourself: What happens if a freelancer who was NOT accepted visits `/jobs/:id/milestones`?

## 5. Decisions
- **Axios 401 handling without hard reload**: `api/client.js` registers an `onUnauthorized` callback from `AuthContext` so a `401` response clears React auth state cleanly instead of calling `window.location.href`.
- **Cascade delete guard in `job.controller.js`**: Uses `mongoose.models.Application` so `deleteJob` deletes related applications without circular model imports.
- **Validation schema structure**: `middleware/validate.js` accepts `{ params, query, body }` so a single middleware call validates URL ObjectIds, query filters, and request bodies uniformly.
Record any choice made where the spec was silent.

## 6. MERN gaps to study (priority order)
1. Mongoose schemas, indexes, `populate`, and why `select:false` hides the password
2. async/await error flow in Express and why `asyncHandler` exists
3. JWT flow: sign, verify, where the token is stored and why that has trade-offs
4. React: `useState`, `useEffect`, context, and controlled forms
5. How React Router protects routes

## 7. Self-test (answer out loud without looking)
- What happens, step by step, from clicking "Apply" to the row appearing in MongoDB?
- How does the server stop freelancer A from changing freelancer B's data? Client A from client B's applicants?
- Why is there a unique index on (job, freelancer) instead of only checking in code?
- What does `errorHandler` do with a duplicate-key error?
- Why is `app.js` separate from `server.js`?
- What would you improve with another week?
