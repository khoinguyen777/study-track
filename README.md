# StudyTrack

A minimalist, zero-clutter academic calendar and deadline tracker built with React 19, Vite, and Tailwind CSS, featuring PWA standalone support, AI-powered schedule parsing, and serverless cross-device synchronization via GitHub Gist.

## Core Features

- **Interactive Monthly Calendar:** Dynamically renders 28–31 day cells with Monday-first weekday headers, quick month navigation (`<`, `>`, `Today`), and color-coded status dots:
  - **Rose dot:** Urgent active tasks ($\le 2$ days left or overdue).
  - **Amber dot:** Active tasks with $> 2$ days remaining.
  - **Sky dot:** Saved daily notes.
- **Four-Mode Workspace:**
  - **`Notes` Tab:** Add tasks with custom deadlines directly under any selected date alongside an auto-saving freeform scratchpad and interactive checklist (completed tasks automatically sort to the bottom).
  - **`Track` Tab:** Aggregates all tasks across every date and categorizes them into three priority buckets based on remaining time until the deadline:
    - **Urgent:** Overdue or $\le 2$ days left.
    - **Medium:** $3 - 5$ days left.
    - **Chill:** $> 5$ days left.
  - **`Plan` Tab (AI Smart Planner):** Paste any unstructured study plan, syllabus, or deadline announcement in Vietnamese or English. Automatically extracts tasks, planned dates (`Do`), and due dates (`Due`) using Gemini (`gemini-3.5-flash-lite` with fallback to `gemini-3.1-flash-lite`) or Groq (`qwen/qwen3.8-27b` with fallback to `openai/gpt-oss-120b`), complete with an editable preview before batch approval.
  - **`Trash` Tab:** Completed tasks automatically move here once their due date passes. Retained on a 30-day rolling timer with one-click restore, individual permanent deletion, or bulk empty options.
- **Cross-Device GitHub Gist Sync:** Optional zero-backend cloud synchronization using a GitHub Personal Access Token (`gist` scope) and a secret Gist (`study_db.json`, or auto-detected Gist filename). Supports full Gist URL or Gist ID input, automatically pulls on load, pushes debounced updates (`600ms`), and includes a manual refresh trigger.
- **PWA & Adaptive UI:** Mobile-first responsive layout with a persistent Dark/Light theme switcher and Web App Manifest (`display: standalone`) for native full-screen installation on mobile devices.
- **Offline-First Persistence:** Instant local caching via browser `localStorage` with real-time status indicators (`Saved`, `Saving...`, `Syncing...`, `Synced`, `Sync Error`).

## Project Structure

```text
study-track/
├── index.html                  # Application HTML entry point (favicon & PWA manifest links)
├── package.json                # Project dependencies and scripts (Vite, React 19, Oxlint)
├── postcss.config.js           # PostCSS configuration for Tailwind CSS
├── tailwind.config.js          # Tailwind CSS v3 configuration (class-based dark mode)
├── vite.config.js              # Vite bundler configuration
├── public/                     # Static public assets served at root
│   ├── logo.png                # App icon and browser favicon
│   └── manifest.json           # PWA configuration for standalone mobile installation
└── src/
    ├── main.jsx                # React DOM root mount
    ├── App.jsx                 # Top-level layout, calendar navigation, theme, and sync wiring
    ├── index.css               # Tailwind directives and custom scrollbar rules
    ├── components/             # Modular UI components
    │   ├── CalendarHeader.jsx  # Month/Year display, Gist Sync popover, theme toggle, and navigation
    │   ├── CalendarGrid.jsx    # 7-column calendar matrix and task/note indicator dots
    │   ├── Workspace.jsx       # Tab container switching between Notes, Track, Plan, and Trash
    │   ├── NotesTab.jsx        # Date-specific task input, checklist, and auto-saving textarea
    │   ├── TrackTab.jsx        # Global deadline aggregator grouped into Chill, Medium, and Urgent
    │   ├── PlanTab.jsx         # AI schedule extractor supporting Gemini / Groq API keys
    │   └── TrashTab.jsx        # 30-day rolling trash bin with restore and purge support
    ├── hooks/                  # Custom React hooks
    │   └── useStudyStorage.js  # Manages localStorage persistence, lifecycle cleanup, Gist sync, and CRUD
    └── utils/                  # Pure helper functions
        ├── dateUtils.js        # Calendar cell generation, date formatting, and deadline countdown logic
        └── aiPlanner.js        # AI-powered schedule parser interfacing with Gemini and Groq APIs
Getting Started
Install dependencies:

Bash
npm install
Start development server:

Bash
npm run dev
Lint code:

Bash
npm run lint
Build for production:

Bash
npm run build
GitHub Gist Sync Setup
Create a Secret Gist at gist.github.com named study_db.json with {} as its initial content, then copy the Gist URL or Gist ID.

Generate a Personal access token (classic) at github.com/settings/tokens/new with the gist scope checked (ghp_...).

Click Sync in the top header of StudyTrack, paste your Token and Gist ID (or full Gist URL), and click Connect.

AI Smart Planner Setup
In the Plan tab, click Set Key in the top right.

Enter your Gemini API key (AIza...) or Groq API key (gsk_...). The key is stored locally in your browser's localStorage.

Paste any natural language schedule (e.g., "Thứ 2 nộp bài tập Lý, tối mai học 30 từ vựng IELTS") and click Generate to extract, review, and adjust dates before adding tasks to your calendar.

Notes & Limitations
Client-Side Storage & Credentials: All notes, tasks, theme settings, and API credentials are stored locally in the browser (study_track_db_v2, study_track_theme, study_track_gist_config, and study_track_ai_key).

Single-User Scope: GitHub Gist Sync is designed for personal cross-device usage (subject to GitHub API rate limits and last-write-wins behavior). Never expose your Personal Access Token publicly.

PWA Installation: On mobile browsers (e.g., Chrome for Android), use Install app rather than Add to Home screen to launch in full-screen standalone mode without the browser URL bar.

Tailwind Version: Configured specifically for Tailwind CSS v3 (tailwindcss@3). Upgrading to v4 requires updating src/index.css and PostCSS configurations.
