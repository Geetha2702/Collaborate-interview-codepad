# SyncRound — Collaborative Coding & Interviews

A full-stack, real-time collaborative technical interview platform built with **React (Vite + Tailwind CSS)**, **Monaco Editor**, **Node.js + Express**, **Socket.IO**, **WebRTC**, **MongoDB (Mongoose)**, and **Judge0 CE**.

## Core Features

- **Authentication & Roles:** Register, Login, Logout, JWT protection, bcrypt password hashing, `interviewer` / `candidate` roles, Profile editing & Password change.
- **Guest Candidate Join:** Candidates join any room via its shareable `/room/:roomId` link using just their name.
- **Real-Time Collaborative Editor:** Monaco Editor with dark/light theme toggle, Reset/Clear/Copy/Download, font size `-`/`+`, `200ms` debounced Socket.IO sync, echo guard, and live colored remote cursors.
- **9 Live-Verified Languages (Judge0 CE):** JavaScript, Python, Java, C++, C, Rust, C#, PHP, and Ruby with custom `stdin`, output/errors, runtime, and memory.
- **Built-in WebRTC Video Chat & Screen Sharing:** Floating dark-glass video card signaled via Socket.IO.
- **Collaborative Whiteboard:** Real-time HTML5 `<canvas>` synced via Socket.IO with colors, eraser, brush size, clear, and PNG download.
- **Synchronized Timer, Notes, Chat & Scorecard:** Server-authoritative `endsAt` countdown timer, auto-saved problem notes, real-time chat, and 1–5 star rubric.
- **Session History, Code Replay & Reports:** Archived `sessions` collection, Code Replay Timeline, `.md` export, and printable PDF report.
- **Question Bank & AI Assistant:** Curated questions with search/filters + Random Question picker, optional Gemini/OpenAI AI Assistant, offline Static Code Quality Analyzer, and Jaccard Code Similarity Detector.
- **Dashboard:** Analytics, Candidates directory, Notifications bell, Settings, and API rate limiting.

## Local Setup

### 1. Start MongoDB & Judge0 CE with Docker
```powershell
docker compose up -d
```

### 2. Start Backend & Frontend
```powershell
# Terminal 1 — Backend
cd backend
npm install
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

## Phase 14 — Production Deployment (Free Tier)

### 1. Push to GitHub
```powershell
git init
git add .
git commit -m "Deploy SyncRound"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Cloud Database & Code Execution
- **MongoDB Atlas:** Create a free **M0** cluster, add a DB user, allow IP `0.0.0.0/0`, copy `MONGODB_URI`.
- **RapidAPI Judge0 CE:** Subscribe to the free **Basic** plan and copy `JUDGE0_API_KEY`.

### 3. Deploy Backend on Render (`render.yaml`)
- Create a **Blueprint** or **Web Service** (`rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`, health check `/api/health`).
- Fill in `MONGODB_URI`, `JUDGE0_API_KEY`, `CLIENT_URL` (your Vercel URL), and optional `GEMINI_API_KEY`.

### 4. Deploy Frontend on Vercel (`frontend/vercel.json`)
- Import the repo on Vercel with **Root Directory** = `frontend`.
- Set:
  - `VITE_API_URL=https://<your-backend>.onrender.com/api`
  - `VITE_SOCKET_URL=https://<your-backend>.onrender.com`
- Click **Deploy**, then update Render's `CLIENT_URL` to your `https://<your-app>.vercel.app` URL and redeploy!
