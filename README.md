# DSA Tutor — adaptive judge with pattern-level failure feedback

An online judge that doesn't just say "Wrong Answer" — it diagnoses *why*
(missing edge case, wrong invariant, off-by-one, complexity mismatch) using
an LLM layered on top of a sandboxed code execution engine.

## Why this project (and not another LeetCode clone)

Most "coding platform" projects just call `eval()` or run code directly on
the host — that's a security hole, not a systems-design decision. This one
runs every submission through an isolated execution layer with no access to
the host server. See "Execution backend" below for the honest story on
Docker vs. the deployed version.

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

**Key design decisions, in case you get asked about them:**
- The LLM call only fires on a non-Accepted verdict — keeps API cost and
  p95 latency down on the common path.
- Test cases are stripped of `expectedOutput` before being sent to the
  client for anything marked `isHidden` — otherwise the "hidden" test is
  visible in the network tab.
- `POST /api/problems` is gated behind a shared admin-key middleware
  (`authAdmin.js`) — a header-based secret, not a full admin-user system,
  which is a deliberate scope choice for a solo project rather than an
  oversight.

## Execution backend: Docker (dev) vs. Piston (deployed) — be ready to explain this

This is worth understanding properly, because it's a genuine engineering
trade-off, not a downgrade, and it's exactly the kind of thing an
interviewer might poke at.

**Locally, this was first built and tested against real Docker
containers** — `docker run` with `--network none`, memory/CPU/pids limits,
and a hard wall-clock timeout via `SIGKILL`. That version is preserved in
git history (`judgeService.js` prior to the Piston swap) if you want to
show it. It's the same shape real judges (Codeforces, LeetCode) use.

**The deployed version uses [Piston](https://github.com/engineer-man/piston),
a free public code-execution API**, instead. Reason: free PaaS hosts
(Render, Railway free tier, etc.) run your app inside their *own*
container and don't expose a Docker socket to it — `spawn('docker', ...)`
works on a laptop with Docker Desktop installed, not on a host where you
don't control the container runtime. Piston gives the same practical
guarantee (isolated execution, no access to your server) without needing
a paid VPS.

If asked "why not just run your own sandbox in production": cost and
deployment-platform constraints, not inability — you already built and
tested the Docker version, and the upgrade path (a VPS with Docker
installed, ~$5-6/month) is known and documented, just not necessary for
a portfolio demo.

## Setup

**Prerequisites:** Node.js, MongoDB (Atlas free tier is fine), a Gemini
API key (free tier at aistudio.google.com). Docker is **not** required —
the deployed judge uses Piston, an external API, so there's nothing to
install locally for code execution.

**Backend:**
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, ADMIN_KEY
npm run seed            # populates 51 verified problems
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

## What's done vs. genuinely still left

**Done:** auth, problem model + routes with admin-key-protected writes,
Piston-based judge (Docker version preserved in git history), Gemini-based
failure diagnosis (`gemini-3.6-flash` via `@google/genai`), submission
history, full React frontend with a Monaco code editor and a custom
"verdict stamp" / "Examiner's Notes" visual treatment, 51 seeded problems
(20 Easy / 22 Medium / 9 Hard) with outputs verified by actually executing
reference solutions, deployed live (Render + Vercel + MongoDB Atlas).

**Genuinely still left** (say these plainly in an interview — naming real
gaps reads better than pretending there aren't any):
- Submissions run synchronously per-request — no job queue (BullMQ/Redis)
  for concurrent load
- No rate limiting on the Piston/Gemini calls
- Difficulty/tag filter UI on the problems list (data already supports it)
- No automated test suite
- Single shared admin key rather than per-admin accounts

## Resume framing

> Built and deployed a full-stack online judge (MERN) that sandboxes and
> executes user code in Python/C++/JS across 50+ DSA problems, returning
> real-time verdicts (Accepted/Wrong Answer/TLE). Integrated Google Gemini
> to diagnose the *type* of mistake behind failed submissions (off-by-one,
> wrong complexity, missing edge cases), invoked only on failure to control
> API cost and latency.

This gives you concrete things to defend in an interview: the
execution-backend trade-off above, the cost-conscious "only call the LLM
on failure" decision, and the admin-key scoping choice — all more
substantive than "I used an AI API."