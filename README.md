# DSA Tutor

An online judge that diagnoses *why* a submission failed — missing edge
case, wrong invariant, off-by-one, complexity mismatch — instead of just
returning "Wrong Answer."

## Architecture

```
React frontend (Vite) — login, problem list, Monaco editor, submission history
        |
        v
Express API  ── /api/auth        (register/login, JWT)
             ── /api/problems    (CRUD, admin-key protected writes, hides
                                   hidden test cases from the client)
             ── /api/submissions ── judgeService.js   (code execution)
                                 └─ llmAnalysisService.js (Gemini —
                                    only called on non-Accepted verdicts)
        |
        v
MongoDB (users, problems, submissions)
```

- The Gemini call only fires on a non-Accepted verdict, to keep API cost
  and latency down on the common path.
- Test cases marked `isHidden` have their `expectedOutput` stripped before
  being sent to the client.
- `POST /api/problems` is gated behind a shared admin-key header
  (`authAdmin.js`) rather than a full admin-user system.

## Execution backend

Code execution originally ran in local Docker containers
(`--network none`, memory/CPU/pids limits, `SIGKILL` on timeout — same
shape as Codeforces/LeetCode use). That version is in the git history.

The deployed version uses [Piston](https://github.com/engineer-man/piston),
a free public code-execution API, instead. Free hosts like Render don't
expose a Docker socket to your app, so `spawn('docker', ...)` only works
with Docker Desktop installed locally, not on a PaaS. Piston gives the
same isolation guarantee without needing a paid VPS. Running a self-hosted
Docker sandbox in production would mean a VPS with Docker installed
(~$5-6/month).

## Setup

Prerequisites: Node.js, MongoDB (Atlas free tier works), a Gemini API key
(aistudio.google.com). Docker is not required — the deployed judge calls
Piston externally.

**Backend:**
```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, ADMIN_KEY
npm run seed            # populates 51 problems
npm run server
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env   # VITE_BACKEND_URL=http://localhost:4000
npm run dev
```
Opens at `http://localhost:5173`.

## Status

Done: auth, problem CRUD with admin-key-protected writes, Piston-based
judge, Gemini-based failure diagnosis (`gemini-3.6-flash` via
`@google/genai`), submission history, React frontend with a Monaco editor,
51 seeded problems (20 Easy / 22 Medium / 9 Hard) with outputs verified
by executing reference solutions, deployed on Render + Vercel + MongoDB
Atlas.

Not done:
- No job queue — submissions run synchronously per request
- No rate limiting on the Piston/Gemini calls
- No difficulty/tag filter UI on the problems list
- No automated tests
- Single shared admin key, not per-admin accounts