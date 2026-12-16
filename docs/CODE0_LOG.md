# Code0 Development Log

> Fill ONLY with real usage. Write each entry right after you do the task, not at the end.
> The assessment asks for 3-5 entries. Five slots are planned (C1-C5); keep the ones you actually did.

## Entry template
**Task ID / name:**
**What I asked Code0 (prompt):**
**What it produced (summary):**
**What I independently verified (commands, tests, manual checks):**
**What I corrected or rejected, and why:**
**Final outcome:**

---

## Entry 1 — Controller authorization & edge-case review
**Task ID / name:** Controller authorization & edge-case review
**What I asked Code0 (prompt):** "Review this controller for authorization bugs or missing edge cases"
**What it produced (summary):** Flagged missing role checks in `createJob` and `applyToJob`, claimed `$text` search should be nested under `filter.search`, and claimed `rejected` status was ignored in `updateApplicationStatus`.
**What I independently verified (commands, tests, manual checks):** Inspected `server/src/routes/job.routes.js` and `server/src/controllers/application.controller.js`, and ran `cd server && npm test` (5 suites, 17 tests passed).
**What I corrected or rejected, and why:** Rejected all three claims: role checks (`auth`, `requireRole`) are enforced in `routes/job.routes.js`, MongoDB `$text` must be a top-level query operator, and `application.status = status; await application.save();` already saves `'rejected'` before `if (status === 'accepted')`.
**Final outcome:** Kept the working implementation and verified all tests pass.

## Entry 2 — AuthContext & 401 auto-logout walkthrough
**Task ID / name:** Frontend JWT storage, hydration, and 401 auto-logout explanation
**What I asked Code0 (prompt):** "Explain how AuthContext.jsx and api/client.js handle JWT storage, /auth/me hydration, and 401 auto-logout"
**What it produced (summary):** Mapped the `localStorage` token lifecycle, `useEffect` `/auth/me` hydration with a `cancelled` unmount guard, and the Axios response interceptor calling `onUnauthorized()` (`logout`) on HTTP 401.
**What I independently verified (commands, tests, manual checks):** Read `client/src/context/AuthContext.jsx` and `client/src/api/client.js` line-by-line and ran `cd client && npm run build` (111 modules transformed, succeeded).
**What I corrected or rejected, and why:** Confirmed the explanation accurately matched the code, including the `localStorage` XSS trade-off documented in `SPEC.md` Section 13.
**Final outcome:** Validated the frontend auth lifecycle for interview explanation.

## Entry 3 — Test coverage gap analysis
**Task ID / name:** Backend test gap check (`jobs.test.js` and `milestones.test.js`)
**What I asked Code0 (prompt):** "What edge cases are missing from jobs.test.js and milestones.test.js compared to spec/SPEC.md?"
**What it produced (summary):** Listed missing edge-case tests (`limit=51` -> 400, freelancer `/jobs/mine` -> 403, `status=bogus` -> 400, double-complete/double-pay milestone -> 400, unauthenticated 401 on milestones) and repeated earlier false-positive claims about `$text` and `rejected`.
**What I independently verified (commands, tests, manual checks):** Checked `server/tests/jobs.test.js` and `server/tests/milestones.test.js`, added the valid missing edge-case assertions, and ran `cd server && npm test`.
**What I corrected or rejected, and why:** Rejected Code0's repeated claims about `$text` and `status: 'rejected'` (both already work as designed); accepted its valid suggestions for testing `limit=51`, `minBudget=0` vs `budget=0`, freelancer `/jobs/mine` 403, and milestone double-complete/double-pay 400.
**Final outcome:** Expanded test coverage while keeping working controller logic intact.

## C1 — T-104 Apply to a job
Suggested prompt (agent-prepared; edit freely): "In `server/src/`, create `models/Application.js` (job ref Job, freelancer ref User, proposal 20-1000, bidAmount >= 1, status pending/accepted/rejected default pending, timestamps, unique compound index on { job: 1, freelancer: 1 }) and `validators/application.schema.js` (validate `:id` ObjectId, `proposal` 20-1000, `bidAmount` >= 1). Add `POST /api/jobs/:id/applications` for freelancers (`auth`, `requireRole('freelancer')`, `validate`) in `controllers/application.controller.js` and mount it on `routes/job.routes.js`. Return 404 if job not found, 400 if job is closed, 409 on duplicate application (via unique index / code 11000), and 201 `{ success: true, data: application }`. Use `ApiError` + `asyncHandler`."
(Entry to be filled by the human.)

## C2 — T-202 Auth and jobs tests
Suggested prompt: "Write Jest + Supertest tests for auth and job endpoints using the setup in tests/setup.js. Cover success paths, validation errors, 401 and 403."

## C3 — T-203 Debugging
Describe the real failing test or bug, how you found the cause, and how Code0 helped (or did not).

## C4 — T-304 Client dashboard component
Suggested prompt: "Create the PostJob page in React using AuthContext and the axios client. Show field-level errors from the API, disable the submit button while loading."

## C5 — T-401 Refactor
Suggested prompt: "Find repeated ownership-check and pagination logic in the controllers and extract helpers without changing behavior."
