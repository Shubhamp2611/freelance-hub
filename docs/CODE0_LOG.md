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

## C1 — T-104 Apply to a job
Suggested prompt (agent-prepared; edit freely): "In this Express/Mongoose project, add POST /api/jobs/:id/applications for freelancers. Follow the existing controller/validator/route structure. Prevent duplicate applications using the unique index and return 409, reject closed jobs with 400, and use ApiError + asyncHandler."
(Entry to be filled by the human.)

## C2 — T-202 Auth and jobs tests
Suggested prompt: "Write Jest + Supertest tests for auth and job endpoints using the setup in tests/setup.js. Cover success paths, validation errors, 401 and 403."

## C3 — T-203 Debugging
Describe the real failing test or bug, how you found the cause, and how Code0 helped (or did not).

## C4 — T-304 Client dashboard component
Suggested prompt: "Create the PostJob page in React using AuthContext and the axios client. Show field-level errors from the API, disable the submit button while loading."

## C5 — T-401 Refactor
Suggested prompt: "Find repeated ownership-check and pagination logic in the controllers and extract helpers without changing behavior."
