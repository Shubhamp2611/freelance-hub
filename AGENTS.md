# AGENTS.md — Instructions for the AI agent (Gemini / Antigravity)

Project: **FreelanceHub** — a MERN job marketplace (assessment for Frigga Cloud, Software Developer Intern).
Before writing ANY code, read `spec/SPEC.md` and `spec/TASKS.md` completely.

## Ground rules
1. **SPEC.md is the source of truth.** Do not add features, libraries or files that the spec does not list. If something is unclear, pick the simplest option that matches the spec and record it under "Decisions" in `docs/EXPLAINER.md`.
2. **Work through `spec/TASKS.md` in order, one task at a time.** Tick the checkbox only when the task's "Done when" checks actually pass. Commit after each task: `feat(T-104): add apply-to-job endpoint`.
3. **Stop at every `REVIEW GATE`** and wait for the human. Summarize what was built and how to verify it.
4. **Tasks tagged `[CODE0]` are done by the human in VS Code with the Code0 extension.** Do not implement them. Instead, add a suggested prompt for that task in `docs/CODE0_LOG.md` and stop. Never write or edit Code0 log entries that claim Code0 was used. Never fabricate usage, results or test output.
5. **Explain as you build.** After every task, update `docs/EXPLAINER.md` for each file you created or changed, using the per-file template there. The human must be able to explain every file in an interview.
6. **Run it before saying it works.** Run the server, tests or build for the task. If something fails, report it honestly with the error. Do not mark the task done.
7. **Security basics:** never commit secrets. `.env` is git-ignored; commit only `.env.example`. Passwords hashed with bcrypt. Never return password hashes.

## Code style
- Server: Node 20+, **CommonJS** (`require`), Express 4, Mongoose 8. Client: Vite + React 18, ES modules, plain CSS (no UI framework).
- Small files, one responsibility each. Controllers are thin. Validation lives in `validators/`. Errors go through `ApiError` + the central error handler.
- Meaningful names, short comments only where the "why" is not obvious. No dead code, no TODO left behind.
- API responses always use the shape defined in SPEC section 6.
- Use async/await with the `asyncHandler` wrapper. No unhandled promise rejections.

## Human-in-the-loop rhythm
Phase -> Review Gate -> human reads EXPLAINER, tests manually -> says "continue". Keep each phase summary under 15 lines.
