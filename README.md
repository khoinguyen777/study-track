# StudyTrack

A minimalist, zero-clutter academic calendar and deadline tracker built with React, Vite, and Tailwind CSS.

## Core Features

- **Interactive Monthly Calendar:** Dynamically renders 28–31 day cells with day-of-week headers, quick month navigation (`<`, `>`, `Today`), and visual status dots (Urgent tasks, Active tasks, Notes).
- **Dual-Mode Workspace:**
  - **`Notes` Tab:** Add tasks with custom deadlines directly under any selected date alongside an auto-saving freeform scratchpad.
  - **`Track` Tab:** Aggregates all tasks across every date and automatically categorizes them into three priority buckets based on remaining time until the deadline:
    - **Urgent:** Overdue or $\le 2$ days left.
    - **Medium:** $3 - 5$ days left.
    - **Chill:** $> 5$ days left.
- **Responsive & Adaptive UI:** Mobile-first layout with a persistent Dark/Light theme switcher.
- **Offline-First Persistence:** Automatic saving via browser `localStorage` with real-time save status indicators.

## Project Structure

```text
study-track/
├── index.html                  # Application HTML entry point
├── package.json                # Project dependencies and scripts
├── postcss.config.js           # PostCSS configuration for Tailwind
├── tailwind.config.js          # Tailwind CSS configuration (class-based dark mode)
├── vite.config.js              # Vite bundler configuration
└── src/
    ├── main.jsx                # React DOM root mount
    ├── App.jsx                 # Top-level layout, calendar navigation, and theme state
    ├── index.css               # Tailwind directives and custom scrollbar rules
    ├── components/             # Modular UI components
    │   ├── CalendarHeader.jsx  # Month/Year display, navigation controls, and theme toggle
    │   ├── CalendarGrid.jsx    # 7-column calendar matrix and task/note indicator dots
    │   ├── Workspace.jsx       # Tab container switching between Notes and Track views
    │   ├── NotesTab.jsx        # Date-specific task input, checklist, and auto-saving textarea
    │   └── TrackTab.jsx        # Global deadline aggregator grouped into Chill, Medium, and Urgent
    ├── hooks/                  # Custom React hooks
    │   └── useStudyStorage.js  # Manages localStorage read/write, debounced auto-save, and task CRUD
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
Notes & Limitations
Local Storage Only: All notes, tasks, and theme preferences are stored locally in the browser (study_track_db_v2 and study_track_theme). Clearing browser site data will wipe saved records.

Single-Device Scope: Data does not sync across different browsers or devices unless connected to a backend database (e.g., Supabase).

Tailwind Version: Configured specifically for Tailwind CSS v3 (tailwindcss@3). Upgrading to v4 requires updating src/index.css and PostCSS configurations.
