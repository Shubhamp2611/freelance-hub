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
- Register / login
- Post a job (client)
- Apply to a job (freelancer)
- Accept an applicant (client)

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

## 5. Decisions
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
