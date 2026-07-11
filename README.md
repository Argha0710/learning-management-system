# AetherLMS - Gamified Learning Management System

AetherLMS is a production-level, gamified **Learning Management System (LMS)** designed with modern web architecture. It features a complete interactive Single Page Application (SPA) showcasing three dedicated user portals (Student, Teacher, Admin), custom analytical visualization, responsive layouts, a theme selector, and embedded game mechanics.

---

## 📂 Project Structure (Monorepo)

The project is structured as a clean monorepo separating client pages from API services:

```
learning-management-system/
├── frontend/             # Single Page React Application (Vite + CSS)
│   ├── src/
│   │   ├── assets/       # Stylesheets and media assets
│   │   ├── components/   # Custom video player, floating chatbot, quiz widgets
│   │   ├── context/      # Unified AppContext for database state simulation
│   │   ├── pages/        # Portals (Student, Teacher, Admin), Auth, Profile, Landing
│   │   ├── App.jsx       # Layout orchestrator & router
│   │   └── main.jsx
│   ├── package.json      # React dependencies (recharts, lucide-react)
│   └── vite.config.js
├── backend/              # Placeholder directory for Express/Node backend integration
│   └── .gitkeep
├── plan.md               # Extensive system blueprint and design document
└── README.md             # This readme file
```

---

## 🏆 Key Features

### 🎮 Gamified Learning Desk
- **Level Progression:** Watch lectures and complete tasks to earn Experience Points (XP) and level up.
- **Login Streaks:** Track daily active habits with consecutive login day streaks.
- **Badge Showcase:** Unlock achievements like *Fast Learner*, *Active Scholar*, and level masteries.

### 👨‍🎓 Student Portal
- **Syllabus Browsing:** Filter and search courses by level or category.
- **Classroom Workspace:** Custom player with adaptive controls and **Interactive Milestones** (video auto-pauses at defined marks to prompt quiz blocks before unlocking playback).
- **RAG AI Assistant:** Inline vector-simulated chatbot answering contextual transcripts queries.
- **Practice Arena:** Dynamic quiz generator supporting Multiple Choice (MCQ), Theory (graded via simulated AI keywords), and Coding blocks (validating syntax outputs).

### 👩‍🏫 Teacher Studio
- **Analytics Hub:** Area & Bar Charts (via Recharts) displaying enrollment trends, revenues, and average watch time.
- **Module Builder:** Form builder to specify modules, video files, and customized milestoned questions.
- **Doubt Board:** central dashboard list displaying timestamped questions with interactive reply lines.

### 👑 Admin Console
- **Financial Desk:** Visualizes gross revenues, 70/30 instructor payout splits, and cash logs.
- **User Manager:** Listing of profiles with active unban/ban triggers.
- **Content Moderation:** Queue checking to approve or deny submitted course launches.
- **System Monitors:** Scroll terminal running simulated API logs, Pinecone queries, and database status rates.

### 🔒 Enhanced Security & Auth (UI Pre-configured)
- **Social Logins:** Sign-in anchors for **Google, Facebook, and LinkedIn** OAuth callback handshakes.
- **Email OTP Verification:** Registration steps require entering a 6-digit OTP code sent to the email address.
- **Forgot Password:** Security view to request reset token credentials link.

---

## 🚀 How to Run Locally

Since the project uses Vite, follow these simple steps to install dependencies and boot the local server:

1. **Navigate to the frontend folder:**
   ```bash
   cd frontend
   ```
2. **Install node dependencies:**
   ```bash
   npm install
   ```
3. **Start the local Vite server:**
   ```bash
   npm run dev
   ```
4. **Open the browser at:**
   - [http://localhost:3000/](http://localhost:3000/) (or `http://localhost:3001/` if port 3000 is occupied).

---

## 🤝 Collaboration Quick Start

To keep branches clean when working with others:

1. **Pull the latest master updates:**
   ```bash
   git checkout main
   git pull origin main
   ```
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit and upload your branch:**
   ```bash
   git add .
   git commit -m "Describe what changes you made"
   git push -u origin feature/your-feature-name
   ```
4. **Open a Pull Request (PR)** on GitHub to merge your branch back into `main`.
