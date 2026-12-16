# FreelanceHub

A lightweight MERN-stack job marketplace where **clients** post jobs and review proposals, and **freelancers** browse, filter, and apply with bids.

## Features
- **Role-based Auth**: Register and log in as `client` or `freelancer` with bcrypt-hashed passwords and 7-day JWT authentication.
- **Job Marketplace**: Clients can create, edit (while open), and delete jobs (cascading to applications). Public browsing with MongoDB text search, skill filter, budget range filter, and pagination.
- **Applications & Hiring Flow**: Freelancers submit proposals with bid amounts (one application per job enforced by a unique compound index; closed jobs rejected). Clients review applicants and accept or reject—accepting closes the job and automatically rejects other pending applications.
- **Milestones & Simulated Payments**: After accepting a freelancer, clients can break work into milestones/tasks. Accepted freelancers mark milestones completed, and clients release simulated escrow payments (`pending` → `completed` → `paid`) with live totals.
- **Validation & Error Handling**: Zod request validation with field-level errors and centralized Mongoose/JWT/API error mapping.

## Technologies
- **Backend**: Node.js 20+, Express 4 (CommonJS), Mongoose 8, MongoDB, Zod, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `morgan`
- **Testing**: Jest, Supertest, `mongodb-memory-server`
- **Frontend**: React 18, Vite 5, `react-router-dom` 6, Axios, plain responsive CSS

## Architecture
```
Browser (React 18 + Vite)
   │  Axios (Authorization: Bearer <jwt>, 401 auto-logout)
   ▼
Express 4 App (helmet, cors, morgan, express.json)
   ├── /api/health
   ├── /api/auth          (validate -> auth.controller -> User)
   ├── /api/jobs          (validate -> auth/requireRole -> job.controller -> Job)
   ├── /api/applications  (validate -> auth/requireRole -> application.controller -> Application)
   ├── /api/milestones    (validate -> auth/requireRole -> milestone.controller -> Milestone)
   └── notFound -> errorHandler (ApiError, Zod, Mongoose, JWT -> standard JSON error)
```

## Setup
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd freelance-hub
   ```
2. **Backend environment & install**
   ```bash
   cd server
   cp .env.example .env
   # Edit server/.env and set MONGODB_URI and JWT_SECRET
   # (Windows tip: if port 5000 gives EACCES, set PORT=5001 here and VITE_API_URL=http://localhost:5001/api in client/.env)
   npm install
   ```
3. **Frontend environment & install**
   ```bash
   cd ../client
   cp .env.example .env
   npm install
   ```

## How to Run
- **Seed demo data** (2 clients, 3 freelancers, 8 jobs, 5 applications):
  ```bash
  cd server
  npm run seed
  ```
- **Start backend** (http://localhost:5000):
  ```bash
  cd server
  npm run dev
  ```
- **Start frontend** (http://localhost:5173):
  ```bash
  cd client
  npm run dev
  ```
- **Run backend tests**:
  ```bash
  cd server
  npm test
  ```

## Screenshots / Demo
- **Browse Jobs (Main Page):**
  ![Browse Jobs](docs/screenshots/01-main.png)
- **Login Page:**
  ![Login](docs/screenshots/02-login.png)
- **Register Page:**
  ![Register](docs/screenshots/03-register.png)

## AI Development Experience
FreelanceHub was built spec-first using [spec/SPEC.md](spec/SPEC.md) and [spec/TASKS.md](spec/TASKS.md), with per-file architecture notes maintained in [docs/EXPLAINER.md](docs/EXPLAINER.md) and manual verification tracked in [docs/TESTING.md](docs/TESTING.md).

## Code0 Tasks
Real Code0 VS Code extension sessions are documented in [docs/CODE0_LOG.md](docs/CODE0_LOG.md):
1. **Controller authorization & edge-case review** — Reviewed `job.controller.js` and `application.controller.js`, independently verified route-level `requireRole` middleware and MongoDB `$text` behavior via `npm test`, and rejected false-positive suggestions.
2. **Frontend auth & 401 auto-logout walkthrough** — Used Code0 to trace `localStorage` token persistence, `/auth/me` hydration, and Axios 401 interceptor cleanup in `AuthContext.jsx` and `client.js`.
3. **Test coverage gap analysis** — Used Code0 to identify missing edge-case tests (`limit=51`, freelancer `/jobs/mine` 403, milestone double-complete/double-pay 400) and added them to the Jest suite.

## Known Limitations
- No refresh tokens (single 7-day JWT)
- No rate limiting
- JWT stored in `localStorage` (trade-off: vulnerable to XSS compared to `httpOnly` cookies)
- No email verification or password reset
- No file/image uploads
- No real-time updates (WebSockets/polling)
- Basic search only (MongoDB text index on job title and description)
- Automated tests cover the backend API only; frontend verification is manual
