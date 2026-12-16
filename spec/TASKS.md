# TASKS — execute in order

Legend: `[CODE0]` = human does this in VS Code using the Code0 extension (agent skips it and prepares a prompt in `docs/CODE0_LOG.md`).
`REVIEW GATE` = stop, summarize, wait for the human.
After EVERY task: update `docs/EXPLAINER.md`, run the relevant check, commit.

## Phase 0 — Setup
- [x] **T-001 Scaffold.** Create folders from SPEC section 4, `.gitignore` (node_modules, .env, dist), root `README.md` skeleton (headings only), `server/` with `npm init` and dependencies, `client/` via Vite React template with react-router-dom and axios.
  Done when: `npm install` works in both, `client` dev server starts.
- [x] **T-002 Server foundation.** `config/env.js`, `config/db.js`, `app.js` (helmet, cors with CLIENT_URL, morgan, express.json), `server.js`, `GET /api/health`.
  Done when: `GET /api/health` returns `{success:true}` and the DB connects.

## Phase 1 — Backend
- [x] **T-101 Error plumbing.** `ApiError`, `asyncHandler`, `notFound`, `errorHandler` (mapping in SPEC section 9).
  Done when: unknown route -> 404 in the standard error shape.
- [x] **T-102 Auth.** `User` model, `validate` middleware, `auth.schema`, register/login/me, `auth` (JWT verify) and `requireRole` middleware.
  Done when: register, login and `/auth/me` work; password never in responses.
- [x] **T-103 Jobs.** `Job` model, job schemas, controller and routes: list (search, filters, pagination), mine, get, create, update, delete.
  Done when: all job endpoints behave per SPEC sections 6-7 (owner checks included).
- [x] **T-104 [CODE0] Apply to a job (C1).** `Application` model, schema, `POST /jobs/:id/applications` with the unique-index duplicate handling and closed-job rule.
  Human does it with Code0. Agent: add a suggested prompt in `CODE0_LOG.md`, then stop.
- [x] **T-105 Application management.** `GET /jobs/:id/applications`, `GET /applications/mine`, `PATCH /applications/:id/status` including the accept rule (close job, reject the others).
  Done when: business rule 4 is verified manually.
- [x] **T-106 Seed script.** `seed/seed.js` creates 2 clients, 3 freelancers, 8 jobs, a few applications. Prints demo logins.
  Done when: `npm run seed` runs twice without crashing (it clears old data first).

**REVIEW GATE 1 — backend.** Human tests every endpoint (Thunder Client/Postman) and reads the backend part of EXPLAINER.

## Phase 2 — Automated tests
- [x] **T-201 Test setup.** Jest + Supertest + mongodb-memory-server in `tests/setup.js`; `npm test` script.
  Done when: a trivial health test passes.
- [x] **T-202 [CODE0] Auth and jobs tests (C2).** Human writes these with Code0.
- [x] **T-203 Application tests + debugging (C3).** Agent writes the application tests. Any failing test or bug found is fixed by the human with Code0 where possible; log the bug, the cause and the fix.
  Done when: `npm test` passes.

**REVIEW GATE 2 — backend tests green.**

## Phase 3 — Frontend
- [x] **T-301 App shell.** `api/client.js`, `AuthContext`, `ProtectedRoute`, router in `App.jsx`, `Navbar`, `Loader`, `ErrorMessage`, base styles.
- [x] **T-302 Auth pages.** `Login`, `Register` with field errors and role selector; redirect after login.
- [x] **T-303 Browse.** `Jobs` (search box, skill and budget filters, pagination), `JobCard`, `JobDetail` with the apply form for freelancers.
- [x] **T-304 [CODE0] Client dashboard (C4).** `PostJob`, `EditJob`, `MyJobs` (with delete confirm), `JobApplicants` (accept/reject). Human builds at least one of these with Code0.
- [x] **T-305 Freelancer view and polish.** `MyApplications`, `NotFound`, loading, error and empty states everywhere, responsive check.
  Done when: the full flow works in the browser for both roles.

**REVIEW GATE 3 — end-to-end demo in the browser.**

## Phase 4 — Quality and submission
- [x] **T-401 [CODE0] Refactor (C5).** Extract repeated logic (e.g. an ownership-check helper, a pagination helper). Tests must still pass.
- [x] **T-402 Manual testing.** Agent creates `docs/TESTING.md` with a table from SPEC section 12 (steps, expected, result). Human fills the results.
- [x] **T-403 README.** Sections required by the email: project name and description, features, technologies, architecture (diagram), setup, how to run, screenshots or demo link, AI development experience, 3-5 Code0 tasks, known limitations (SPEC section 13). Leave screenshot and demo link placeholders for the human. Do not invent Code0 content; link to `docs/CODE0_LOG.md`.
- [x] **T-404 Finalize EXPLAINER.** Complete the request-flow walkthroughs, decisions and self-test questions.
- [x] **T-405 Fresh-clone check.** Clone into a new folder, follow the README exactly, fix any gap.

**FINAL GATE — human reviews, records the demo, pushes to a public repo, submits.**
