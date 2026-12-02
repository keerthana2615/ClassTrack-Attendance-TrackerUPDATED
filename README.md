# ClassTrack – Student Attendance Management System

**ClassTrack** is a responsive React-based Student Attendance Management System designed to help college students monitor subject-wise attendance, set personal attendance targets, calculate recovery classes needed to stay eligible, analyze trends, and export academic reports. All student records and preferences persist locally in the browser using `localStorage`.

---

## Technologies Used

- **React 19** — Component-driven UI architecture and state management
- **TypeScript / JavaScript (ES2022)** — Type-safe domain calculations and modular helpers
- **Vite** — Fast local development server and production bundler
- **Tailwind CSS** — Responsive purple, blue, and white interface styling
- **Lucide React** — Crisp UI icons
- **Browser Local Storage** — Persistent client-side storage for subjects, records, goals, and activity logs

---

## Features

### Enhanced & New Features
- **Attendance Goals:** Set custom target attendance percentages (`50%`–`100%` or quick presets `75%`, `80%`, `85%`, `90%`) individually for each subject.
- **Goal Progress Bars:** Visual progress bars displaying current attendance percentage against each subject's target marker.
- **Additional Classes Calculator:** Automatically computes the exact number of consecutive classes a student must attend to reach their target percentage (or shows the safe buffer of classes that can be missed when already on target).
- **Motivational Performance Messages:** Dynamic overall and per-subject guidance tailored to current attendance standing.
- **Enhanced Dashboard Summary:** Circular overall attendance ring, attended/missed counters, goals-met overview, and one-click Present/Absent marking.
- **Recent Activity Section:** Chronological feed tracking attendance marks, goal updates, and subject changes with timestamps.

### Core Features Preserved
- **Subject Management:** Add, edit, search, and delete subjects with subject codes, faculty names, credits, and quick `+1 Present` / `+1 Absent` controls.
- **Attendance Records:** Filterable, searchable log of dated sessions (`Lecture`, `Lab`, `Tutorial`) with inline status toggling and record deletion.
- **Attendance Analytics:** Subject-wise current vs. target comparison chart, 5-week attendance trend chart, and subject variance matrix.
- **Attendance Calendar:** Monthly calendar view displaying daily attendance summaries and an inline form to log sessions on any selected date.
- **Reports:** Printable academic attendance statement with eligibility status, CSV spreadsheet export, and student profile header.
- **Settings:** Editable student profile, configurable university minimum threshold, JSON backup export/import, and sample data reset controls.

---

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/keerthana2615/ClassTrack-Attendance-Tracker.git
   cd ClassTrack-Attendance-Tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## Execution Instructions

- **Start the development server:**
  ```bash
  npm run dev
  ```
  Open the local URL shown in your terminal (for example `http://localhost:3000`).

- **Build for production:**
  ```bash
  npm run build
  ```

- **Type-check the codebase:**
  ```bash
  npm run lint
  ```

---

## Git Commands Used

For a complete beginner-friendly guide with practical examples, see [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md).

```bash
git clone https://github.com/keerthana2615/ClassTrack-Attendance-Tracker.git
git status
git add .
git commit -m "Update project"
git push
git pull
git branch
git switch
git merge
git log
```

---

## GitHub Repository Information

- **Repository Name:** `ClassTrack-Attendance-Tracker`
- **Repository URL:** [https://github.com/keerthana2615/ClassTrack-Attendance-Tracker](https://github.com/keerthana2615/ClassTrack-Attendance-Tracker)

---

## Author Information

- **Name:** HG KEERTHANA
- **USN:** R25EA084
- **Course:** B.Tech AIML
- **Section:** AIML B
- **University:** REVA University
