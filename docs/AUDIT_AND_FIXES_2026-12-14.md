# TalentHunt Audit, Mistakes & Fixes Log (2026-12-14)

This document records the curriculum, UI, routing, and cleanup issues identified in **TalentHunt** (`C:\Users\HP\Documents\Fax\TalentHunt`), their root causes, and the exact fixes applied.

---

## 1. Repository & Temporary File Cleanup

- **Issue:** Unneeded temporary, cache, and backup artifacts (`scratch/edge_tmp`, `scratch/__pycache__`, 90+ temporary screenshots/HTML/JSON/script files, `.bak` files, and an old pre-migration backup folder) cluttered the local project directory (~64 MB).
- **Verification:** Confirmed zero references to `scratch/` in `src/`, `scripts/`, `tests/`, `server.js`, `index.js`, and `package.json`, and confirmed `scratch/`, `*.bak`, and `backup_*/` were already excluded in `.gitignore`.
- **Fix Applied:** Removed:
  - `scratch/` (63.48 MB, including `edge_tmp/` and `__pycache__/`)
  - `data/Master Data Collection.xlsx.bak` (290 KB)
  - `backup_pre_migration_20261116_200328/`

---

## 2. Curriculum & Question Distribution Anomalies (Class III)

### 2.1 Out-of-Syllabus Questions in Class III
- **Mistake / Anomaly:**
  - `q-master-139` (*"Which of these is a chemical change?"*) was assigned to `science-class3` under `Chemistry Basics` (1 question only).
  - `q-master-95` (*"A bag has red and blue balls in ratio 3:5..."*) was assigned to `math-class3` under `Percentages & Ratios`.
- **Fix Applied (PostgreSQL):**
  - Reassigned `q-master-139` to `science-class7` (`olympiad_grade = 7`).
  - Reassigned `q-master-95` to `math-class6` (`olympiad_grade = 6`).

### 2.2 Missing Unit 2 in Class III Mathematics & Secondary Unit Titles in Primary Science
- **Mistake / Anomaly:**
  - `CBSE_UNIT_TEMPLATES.mathematics` in `src/services/curriculumCluster.js` defined Unit 2 as *Algebra & Coordinate Geometry* (Classes 6–10). Because Class III has no Algebra questions, `clusterSubjectIntoUnits()` dropped Unit 2 and jumped from **Unit 1** directly to **Unit 3**.
  - `CBSE_UNIT_TEMPLATES.science` used Class 9–10 naming (*"Chemical Substances — Nature & Behaviour"*) for Primary grades.
- **Fix Applied (`src/services/curriculumCluster.js` & `src/routes/quiz.js`):**
  - Added `PRIMARY_UNIT_TEMPLATES` for Classes 3–5:
    - **Mathematics Unit 2:** *Fractions, Time, Money & Measurement* (`fractions_measurement`)
    - **Science Unit 1:** *Matter, Materials & Everyday Science*
  - Updated `clusterSubjectIntoUnits()` to re-number active units sequentially (`Unit 1`, `Unit 2`, ...) so no unit numbers are ever skipped.
  - Added `findUnitTemplateByKey(unitKey, grade)` and wired `src/routes/quiz.js` to use it.
- **Verified Result:**
  - `math-class3`: 5 sequential units (Unit 1: 78 Qs, Unit 2: 20 Qs, Unit 3: 12 Qs, Unit 4: 5 Qs, Unit 5: 36 Qs).
  - `science-class3`: 5 sequential units (Unit 1: 10 Qs, Unit 2: 59 Qs, Unit 3: 5 Qs, Unit 4: 5 Qs, Unit 5: 10 Qs).

---

## 3. Question Count Mismatch (`1 Qs` Badge vs. `15 Questions` Loaded)

- **Mistake / Anomaly:** Clicking a subtopic pill showing `1 Qs` loaded 15 questions from other grades.
- **Root Cause (`public/js/api.js`):** `TalentHuntAPI` had a **duplicate** `getPracticeQuiz(topicId)` method (lines 386–415) that overwrote the earlier `getPracticeQuiz(topicId, subjectId)` (lines 362–365) and **dropped `subjectId`**, `mode`, `difficulty`, and `duration_seconds`. Without `subjectId`, `/api/quiz/practice/sec-...` matched that section name across all grades (3–10).
- **Fix Applied (`public/js/api.js`):**
  - Removed the duplicate method and unified `getPracticeQuestions(topicId, subjectId)` and `getPracticeQuiz(topicId, subjectId)` to always forward `subjectId` (using `&` when `topicId` already contains `?`) and preserve `mode`, `duration_seconds`, `difficulty`, and `topic`.

---

## 4. Non-Functional Buttons: `Drill`, `Mastery (25 Qs)`, and `Easy` / `Medium` / `Hard`

- **Mistake / Anomaly:** Hovering showed a pointer cursor, but clicking `🎯 Drill`, `⏱️ Mastery (25 Qs)`, or `🟢 Easy` / `🟡 Medium` / `🔴 Hard` appeared to do nothing.
- **Root Causes:**
  1. `startUnitPractice()` and `startUnitMasteryTest()` in `public/js/app.js` called `startPractice()` directly without switching the active view to `#practice-view`, so the quiz rendered into a hidden container (`display: none`).
  2. `src/routes/quiz.js` ignored the `difficulty` filter whenever fewer than 3 questions matched (`if (diffFiltered.length >= 3)`).
- **Fixes Applied:**
  - `public/js/app.js`: Updated `startPractice()` to hide other `.student-zone-wrap .app-view` panels, show `#practice-view`, update `studentSubView = 'practice'`, and scroll to top (plus show a clear alert if 0 questions are returned).
  - `src/routes/quiz.js`: Updated difficulty filtering to `if (diffFiltered.length > 0)` so selecting Easy, Medium, or Hard always filters to that difficulty when matching questions exist.

---

## 5. Non-Functional Olympiad Exam Launch (`Enter Exam Hall` -> `Start Examination Now`)

- **Mistake / Anomaly:** Clicking `Enter Exam Hall` or `Take Olympiad Mock Exam` opened the rules modal, and clicking `🚀 Start Examination Now` appeared to do nothing.
- **Root Cause (`public/js/app.js`):** `confirmStartExamNow()` closed `#exam-instructions-modal`, initialized the quiz and timer, and called `renderOlympiadQuestion()`, **but never made `#olympiad-view` visible**.
- **Fix Applied (`public/js/app.js`):**
  - Updated `confirmStartExamNow()` to hide other sub-views, display `#olympiad-view`, set `studentSubView = 'olympiad-room'`, and scroll to top.
  - Updated `navigateTo('olympiad-room')` so `#olympiad-view` is only shown once the user confirms `Start Examination Now` (avoiding a blank exam screen if the user clicks Cancel).

---

## 6. Confusing Navigation Roadmap (`Class III Curriculum` Only Visible on Back)

- **Mistake / Anomaly:** `resumeStudentLearning()` jumped directly into `math-class3` (`subject-detail-view`), bypassing `subjects-view` (`Class III Curriculum`), and `subjects-view` had hardcoded `"Class III Curriculum"` text while `subject-detail-view` lacked a breadcrumb.
- **Fixes Applied (`public/js/app.js` & `public/index.html`):**
  - Updated `resumeStudentLearning()` to open `subjects` (`Class Curriculum`) when no prior practice activity is being resumed.
  - Updated `renderSubjectsView()` to dynamically display `Class {Roman} Curriculum` and `Grade {N} Curriculum` for the active grade.
  - Added a dynamic breadcrumb (`Dashboard / Class {Roman} Curriculum / {Subject}`) and back button (`← Back to Class {Roman} Curriculum`) in `#subject-detail-view`.

---

## 7. Verification & Deployment Status

- **Syntax Checks:** `node --check` passed on `src/services/curriculumCluster.js`, `src/routes/quiz.js`, `public/js/api.js`, and `public/js/app.js`.
- **Database Checks:** Verified live PostgreSQL queries for `math-class3` and `science-class3` return 5 sequential units each with out-of-syllabus questions removed.
- **Deployment Note:** Database updates are live in Neon PostgreSQL. Code changes in `C:\Users\HP\Documents\Fax\TalentHunt` must be committed and pushed to `main` to update the hosted Render deployment.
