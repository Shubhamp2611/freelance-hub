# Manual Testing Checklist

Based on `spec/SPEC.md` Section 12. Run the backend (`cd server && npm run seed && npm run dev`) and frontend (`cd client && npm run dev`) before testing.

| # | Check | Steps | Expected | Result (Human) |
|---|---|---|---|---|
| 1 | Register & login (both roles) | Register a client and a freelancer on `/register`, then login on `/login`; try wrong password; try duplicate email. | 201/200 with redirect; wrong password -> 401 message; duplicate email -> 409 message. | |
| 2 | Client job CRUD & role guard | As client, create, edit (while open), and delete a job. Try visiting `/post-job` or calling `POST /api/jobs` as freelancer. | Client succeeds; freelancer blocked (redirected in UI / 403 on API). | |
| 3 | Search, filters & pagination | On `/`, filter by keyword, skill, min/max budget, and switch pages. | Matching open jobs shown; closed jobs hidden from default list. | |
| 4 | Freelancer apply rules | As freelancer, apply to an open job; try applying a second time; try applying to a closed job. | First succeeds; second -> 409 error; closed job -> 400 / form hidden. | |
| 5 | Accept/reject applicants | As job owner on `/my-jobs/:id/applicants`, accept one applicant when 2+ pending exist. | Accepted -> `accepted`, job -> `closed`, other pending -> `rejected`. | |
| 6 | Cross-client isolation | Log in as Client B and try to view/edit/delete Client A's job or view/decide its applicants. | 403 Forbidden error. | |
| 7 | Validation & error shapes | Submit short title/proposal, invalid ObjectId `/jobs/abc`, or unknown API route `/api/nope`. | Field-level errors (400), invalid ObjectId (400), unknown route (404). | |
| 8 | Automated backend tests | Run `cd server && npm test`. | All Jest + Supertest suites pass. | |
| 9 | Fresh-clone setup | Follow `README.md` in a fresh clone. | Installs, seeds, tests, and runs cleanly. | |
