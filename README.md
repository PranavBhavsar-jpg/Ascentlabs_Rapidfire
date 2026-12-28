# TECHSPRINT – The Ultimate Tech Quiz

**Think Fast. Answer Smart.**

TECHSPRINT is a modern, responsive, dark-themed quiz web application built with vanilla HTML, CSS, and JavaScript. Designed as a portfolio-ready Web Development Internship project, it pairs a sleek glassmorphism interface with timed multiple-choice rounds, instant visual and audio feedback, Fisher-Yates question shuffling, and persistent high-score tracking.

---

## Project Overview

TECHSPRINT challenges players with **10 randomized tech questions per round** and a **15-second countdown timer** for each question. Questions cover beginner-friendly topics across Computer Fundamentals, JavaScript, HTML & CSS, Programming, and Internet & Technology.

The application runs entirely in the browser with **no backend, build tools, or external libraries**. Quiz data (`QUESTIONS_DATA`) is cleanly separated from the quiz engine, timers, audio synthesis, and DOM state management inside `script.js`.

---

## Features

- **Dark Glassmorphism UI**: Deep navy/black backdrop with ambient glowing orbs, purple-to-electric-blue gradients, frosted-glass cards, and smooth CSS transitions.
- **Start Screen**: Displays TECHSPRINT branding, quiz rules (10 questions, 15s per question), topic badges, saved highest score, and a **Start Quiz** button.
- **Timed Question Screen**:
  - One question at a time (`Question X of 10`) with category badge and animated progress bar.
  - Circular SVG 15-second countdown timer with visual warning (amber at `<= 7s`) and urgent pulse (red at `<= 4s`).
  - Live score counter with bump animation and keyboard shortcut support (`1`–`4` or `A`–`D`).
  - Mid-quiz **Restart** button that resets all state and starts a fresh shuffled round.
- **Instant Answer Feedback & Auto-Advance**:
  - Correct choices highlight in green; incorrect choices highlight in red while revealing the correct answer in green.
  - All options lock immediately after selection or timeout to prevent duplicate scoring.
  - Displays a brief explanation banner and automatically advances after ~1.2 seconds (`1200ms`).
- **Results Screen & Answer Breakdown**:
  - Animated SVG accuracy ring showing percentage, final score, correct count, incorrect count (with timeout count when applicable), and saved highest score.
  - Dynamic performance message and a *"New Highest Score!"* badge when a record is beaten.
  - Expandable **Review Answer Breakdown** listing every question, your selected answer, the correct answer, and its explanation.
- **Web Audio Sound Toggle**: Synthesized UI sound effects (clicks, correct chimes, incorrect/timeout tones, completion fanfare) via the browser's Web Audio API, with mute state saved in `localStorage`.
- **Responsive Design**: Adapts cleanly across desktop, tablet, and mobile viewports (`375px` and up) with `prefers-reduced-motion` support.

---

## Technologies Used

- **HTML5**: Semantic structure, accessible ARIA attributes (`aria-live`, `role="progressbar"`, `role="timer"`), and inline SVG icons/rings.
- **CSS3**: Custom properties (`:root` design tokens), Flexbox, CSS Grid, `backdrop-filter` glassmorphism, keyframe animations, and responsive media queries.
- **Vanilla JavaScript (ES6+)**: Modular sections, `setInterval` / `setTimeout` lifecycle management, Web Audio API (`AudioContext`), Fisher-Yates shuffle, keyboard event handling, and `localStorage` persistence.

---

## Project Folder Structure

```text
Ascentlabs_Rapidfire/
├── index.html          # Application markup (Start, Question, and Results screens)
├── style.css           # Dark glassmorphism theme, animations, and responsive styles
├── script.js           # Question data bank, quiz state machine, timer, audio, and storage
├── README.md           # Project documentation
└── screenshots/        # Application screenshots referenced below
    ├── home.png
    ├── quiz.png
    └── results.png
```

---

## Instructions to Run Locally

Because TECHSPRINT has no backend or build step, you can run it in seconds:

### Option 1: Open Directly in a Browser
1. Download or clone the project folder.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, or Safari).

### Option 2: Run with a Local Development Server (Recommended)
Running over `http://localhost` ensures consistent `localStorage` behavior across refreshes:

- **Using VS Code Live Server**:
  1. Open the project folder in VS Code.
  2. Right-click `index.html` and select **Open with Live Server**.

- **Using Python**:
  ```bash
  python -m http.server 8000
  ```
  Then visit `http://localhost:8000` in your browser.

---

## How the Countdown Timer and Scoring Work

### Countdown Timer
- Each question starts with `timeRemaining = 15` (`QUIZ_CONFIG.secondsPerQuestion`).
- `startQuestionTimer()` first calls `clearAllTimers()` to guarantee no previous `setInterval` or `setTimeout` is still running, then starts a single `1000ms` interval stored in `state.timerIntervalId`.
- Every second, `timeRemaining` decrements by `1` and `updateTimerUI()` updates both the numeric readout and the SVG circular ring (`stroke-dashoffset`).
- When `timeRemaining` reaches `0`, `handleTimeout()` locks the options, reveals the correct answer in green, increments `incorrectCount` and `timeoutCount`, logs the entry as `"timeout"`, and schedules the next step after `1200ms` (`autoAdvanceDelayMs`).
- `clearAllTimers()` is invoked on every answer selection, timeout, restart, return to home, and quiz completion so duplicate intervals can never occur.

### Scoring & Duplicate-Prevention
- Each correct answer increments `state.score` and `state.correctCount` by `1`.
- Incorrect selections and timeouts increment `state.incorrectCount` without adding points.
- `state.isAnswerLocked` is set to `true` (and all option buttons are disabled) the moment an option is clicked or time expires, ensuring multiple clicks or a simultaneous timeout can never double-count a question.
- At the end of the round (`endQuiz()`), percentage accuracy is computed as `Math.round((state.score / total) * 100)`.

---

## How Question Shuffling Works

- The full question bank lives in `QUESTIONS_DATA` (12 questions across 5 tech categories) at the top of `script.js`.
- At the start of every new game (`resetQuizState()`), `buildRoundQuestions(QUESTIONS_DATA, 10)` calls `shuffleArray()`—an unbiased **Fisher-Yates shuffle**:
  ```js
  function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  ```
- A shallow copy is shuffled in-place so `QUESTIONS_DATA` remains unmodified, and the first 10 questions are sliced for the round—ensuring every playthrough presents a fresh order.

---

## How `localStorage` Saves the Highest Score

- TECHSPRINT persists the player's best score under the key `"techsprint_high_score"` (and sound preference under `"techsprint_sound_enabled"`).
- On page load (`init()`), `loadHighScore()` reads `localStorage.getItem("techsprint_high_score")`, parses it safely as a base-10 integer clamped between `0` and `10`, and updates the Start Screen and top header badge.
- When a quiz finishes (`endQuiz()`), if `state.score > state.highScore`, `state.highScore` is updated, `saveHighScore()` writes the new record to `localStorage`, and the Results Screen displays the **New Highest Score!** badge.
- All `localStorage` reads and writes are wrapped in `try / catch` blocks so the app continues working smoothly even if browser storage is restricted.

---

## Screenshots

> Add your captured screenshots into a `screenshots/` folder at the project root using the filenames below.

### Start Screen
![TECHSPRINT Start Screen](Screenshots/home.png)

### Question Screen
![TECHSPRINT Question Screen](Screenshots/quiz.png)

### Results Screen
![TECHSPRINT Results Screen](Screenshots/results.png)
