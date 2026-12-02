# Git & GitHub Workflow Guide — ClassTrack

This document explains the essential Git and GitHub commands used during the development and enhancement of **ClassTrack – Student Attendance Management System** for the college practical assignment.

**Repository:** `https://github.com/keerthana2615/ClassTrack-Attendance-Tracker`  
**Student:** HG KEERTHANA (`R25EA084`) — B.Tech AIML, Section AIML B, REVA University

---

## Essential Git Commands Explained

### 1. `git clone`
- **Purpose:** Downloads a complete copy of a remote GitHub repository (including all files, folders, and commit history) onto your local computer so you can work on it.
- **When to use:** When starting work on an existing GitHub project on a new computer or lab system.
- **Example:**
  ```bash
  git clone https://github.com/keerthana2615/ClassTrack-Attendance-Tracker.git
  cd ClassTrack-Attendance-Tracker
  ```

---

### 2. `git status`
- **Purpose:** Shows the current state of your working folder and staging area. It tells you which files have been modified, which new files are untracked, and which changes are ready to be committed.
- **When to use:** Before staging files, before committing, or anytime you want to check what you have changed.
- **Example:**
  ```bash
  git status
  ```
  *Sample output:* Tells you if `src/components/AttendanceGoalsView.tsx` is modified or untracked, and confirms which branch you are currently on.

---

### 3. `git add .`
- **Purpose:** Stages all modified, newly created, and deleted files in the current directory so Git knows to include them in the next commit.
- **When to use:** After editing code or documentation and verifying the changes with `git status`.
- **Example:**
  ```bash
  git add .
  ```
  *(Note: To stage only one specific file instead of all files, you can run `git add README.md`.)*

---

### 4. `git commit -m "Update project"`
- **Purpose:** Saves a permanent snapshot of your staged changes in the local Git history along with a short descriptive message explaining what was updated.
- **When to use:** After staging your work with `git add .` to record a clean milestone.
- **Example:**
  ```bash
  git commit -m "Update project"
  ```
  *Tip:* You can also use specific commit messages like `git commit -m "Add Attendance Goals feature and recent activity feed"`.

---

### 5. `git push`
- **Purpose:** Uploads your local commits to the remote repository on GitHub so your online repository stays up to date and team members or evaluators can see your work.
- **When to use:** After committing your changes locally.
- **Example:**
  ```bash
  git push origin main
  ```
  *(If pushing a newly created feature branch for the first time: `git push -u origin feature/attendance-goals`.)*

---

### 6. `git pull`
- **Purpose:** Fetches the latest commits from the remote GitHub repository and merges them into your current local branch.
- **When to use:** Before starting new work or when someone else (or another computer) pushed updates to GitHub.
- **Example:**
  ```bash
  git pull origin main
  ```

---

### 7. `git branch`
- **Purpose:** Lists all local branches in your repository and highlights the branch you are currently on. It can also be used to create a new branch so you can build features safely without breaking the `main` branch.
- **When to use:** When checking existing branches or starting work on a new feature.
- **Examples:**
  ```bash
  # List all branches
  git branch

  # Create a new branch named feature/attendance-goals
  git branch feature/attendance-goals
  ```

---

### 8. `git switch`
- **Purpose:** Moves you from your current branch to another branch. Adding `-c` creates a new branch and switches to it in a single command.
- **When to use:** When starting a new feature branch or returning to `main`.
- **Examples:**
  ```bash
  # Create and switch to a new branch
  git switch -c feature/attendance-goals

  # Switch back to the main branch
  git switch main
  ```

---

### 9. `git merge`
- **Purpose:** Combines the commits and changes from another branch (such as a completed feature branch) into the branch you are currently on (usually `main`).
- **When to use:** Once your new feature is tested and ready to be integrated into the main project.
- **Example:**
  ```bash
  git switch main
  git merge feature/attendance-goals
  ```

---

### 10. `git log`
- **Purpose:** Displays the commit history of the repository, showing each commit ID (hash), author name, date, and commit message.
- **When to use:** To review past changes, verify that a commit succeeded, or inspect project progress for your assignment.
- **Examples:**
  ```bash
  # View full commit history
  git log

  # View a compact one-line summary of recent commits
  git log --oneline -n 10
  ```

---

## Step-by-Step Practical Assignment Workflow

Follow these steps in your terminal to demonstrate a complete Git & GitHub workflow:

1. **Clone the repository and pull latest changes:**
   ```bash
   git clone https://github.com/keerthana2615/ClassTrack-Attendance-Tracker.git
   cd ClassTrack-Attendance-Tracker
   git pull origin main
   ```
2. **Create and switch to a feature branch:**
   ```bash
   git switch -c feature/attendance-goals
   ```
3. **Check modified files after adding features and documentation:**
   ```bash
   git status
   ```
4. **Stage and commit your updates:**
   ```bash
   git add .
   git commit -m "Update project"
   ```
5. **Switch to `main`, merge the feature branch, and push to GitHub:**
   ```bash
   git switch main
   git merge feature/attendance-goals
   git push origin main
   ```
6. **Verify the commit history:**
   ```bash
   git log --oneline -n 5
   ```
