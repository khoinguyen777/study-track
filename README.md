# StudyTrack

A minimalist, zero-clutter academic calendar and deadline tracker built with React, Vite, and Tailwind CSS, featuring PWA standalone support and serverless cross-device synchronization via GitHub Gist.

## Core Features

- **Interactive Monthly Calendar:** Dynamically renders 28–31 day cells with day-of-week headers, quick month navigation (`<`, `>`, `Today`), and visual status dots (Urgent tasks, Active tasks, Notes).
- **Dual-Mode Workspace:**
  - **`Notes` Tab:** Add tasks with custom deadlines directly under any selected date alongside an auto-saving freeform scratchpad.
  - **`Track` Tab:** Aggregates all tasks across every date and automatically categorizes them into three priority buckets based on remaining time until the deadline:
    - **Urgent:** Overdue or $\le 2$ days left.
    - **Medium:** $3 - 5$ days left.
    - **Chill:** $> 5$ days left.
- **Cross-Device GitHub Gist Sync:** Optional zero-backend cloud synchronization using a GitHub Personal Access Token (`gist` scope) and a secret Gist (`study_db.json`). Automatically pulls on load, pushes debounced updates, and supports manual refresh.
- **PWA & Adaptive UI:** Mobile-first layout with a persistent Dark/Light theme switcher and Web App Manifest (`display: standalone`) for native full-screen installation on mobile devices.
- **Offline-First Persistence:** Instant local caching via browser `localStorage` with real-time status indicators (`Saved`, `Saving...`, `Syncing...`, `Synced`, `Sync Error`).

## Project Structure

```text
study-track/
├── index.html                  # Application HTML entry point (includes favicon & PWA manifest links)
├── package.json                # Project dependencies and scripts
├── postcss.config.js           # PostCSS configuration for Tailwind
├── tailwind.config.js          # Tailwind CSS configuration (class-based dark mode)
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
    │   ├── Workspace.jsx       # Tab container switching between Notes and Track views
    │   ├── NotesTab.jsx        # Date-specific task input, checklist, and auto-saving textarea
    │   └── TrackTab.jsx        # Global deadline aggregator grouped into Chill, Medium, and Urgent
    ├── hooks/                  # Custom React hooks
    │   └── useStudyStorage.js  # Manages localStorage persistence, GitHub Gist API sync, and task CRUD
    └── utils/                  # Pure helper functions
        └── dateUtils.js        # Calendar cell generation, date formatting, and deadline countdown logic
Getting Started
Install dependencies:

Bash
npm install
Start development server:

Bash
npm run dev
Build for production:

Bash
npm run build
GitHub Gist Sync Setup
Create a Secret Gist at gist.github.com named study_db.json with {} as its initial content, then copy the Gist ID from the URL.

Generate a Personal Access Token at github.com/settings/tokens with gist read/write permission.

Click Sync in the top header of StudyTrack, enter your Token and Gist ID, and click Connect.

Notes & Limitations
Client-Side Storage & Credentials: All notes, tasks, theme settings, and Gist credentials are stored locally in the browser (study_track_db_v2, study_track_theme, and study_track_gist_config).

Single-User / Small-Group Scope: GitHub Gist Sync is designed for personal cross-device usage (subject to GitHub API rate limits and last-write-wins behavior). Do not expose your Personal Access Token publicly.

PWA Installation: On mobile browsers (e.g., Chrome for Android), use "Install app" rather than "Add to Home screen" to launch in full-screen standalone mode without the browser URL bar.

Tailwind Version: Configured specifically for Tailwind CSS v3 (tailwindcss@3). Upgrading to v4 requires updating src/index.css and PostCSS configurations.
