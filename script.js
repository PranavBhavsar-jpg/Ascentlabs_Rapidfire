"use strict";

/* ==========================================================================
   SECTION 1: QUESTION DATA BANK (Separated from Quiz Logic)
   Each item contains: question, options (4 choices), correctAnswer, explanation
   (plus a topic category label for display).
   ========================================================================== */
const QUESTIONS_DATA = [
  {
    category: "Computer Fundamentals",
    question: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Personal Utility",
      "Core Performance Unit",
      "Central Program Upload"
    ],
    correctAnswer: "Central Processing Unit",
    explanation: "The CPU executes instructions and performs calculations, acting as the brain of the computer."
  },
  {
    category: "Computer Fundamentals",
    question: "Which type of memory is volatile and clears when the computer is powered off?",
    options: [
      "SSD",
      "ROM",
      "RAM",
      "Hard Disk Drive"
    ],
    correctAnswer: "RAM",
    explanation: "RAM (Random Access Memory) stores temporary active data and loses its contents without power."
  },
  {
    category: "JavaScript",
    question: "Which keyword declares a block-scoped variable whose value cannot be reassigned?",
    options: [
      "var",
      "let",
      "const",
      "static"
    ],
    correctAnswer: "const",
    explanation: "Variables declared with const cannot be reassigned after their initial value is set."
  },
  {
    category: "JavaScript",
    question: "Which array method adds one or more elements to the end of an array?",
    options: [
      "shift()",
      "push()",
      "pop()",
      "unshift()"
    ],
    correctAnswer: "push()",
    explanation: "Array.prototype.push() appends items to the end of an array and returns the new length."
  },
  {
    category: "JavaScript",
    question: "What does the strict equality operator (===) compare in JavaScript?",
    options: [
      "Only value",
      "Only data type",
      "Both value and data type",
      "Memory address only"
    ],
    correctAnswer: "Both value and data type",
    explanation: "Strict equality (===) checks that two values are equal without performing type coercion."
  },
  {
    category: "HTML & CSS",
    question: "Which HTML element is used for the largest main heading on a page?",
    options: [
      "<head>",
      "<heading>",
      "<h6>",
      "<h1>"
    ],
    correctAnswer: "<h1>",
    explanation: "<h1> represents the highest-level heading in HTML, establishing page structure and hierarchy."
  },
  {
    category: "HTML & CSS",
    question: "Which CSS property controls the space inside an element's border?",
    options: [
      "margin",
      "padding",
      "gap",
      "outline"
    ],
    correctAnswer: "padding",
    explanation: "Padding adds inner breathing room between an element's content and its border."
  },
  {
    category: "HTML & CSS",
    question: "Which HTML attribute provides alternative text when an image cannot load?",
    options: [
      "title",
      "caption",
      "alt",
      "src"
    ],
    correctAnswer: "alt",
    explanation: "The alt attribute improves accessibility for screen readers and displays if the image fails."
  },
  {
    category: "Programming",
    question: "In programming, what is a loop used for?",
    options: [
      "Storing permanent database records",
      "Repeating a block of code while a condition holds",
      "Converting CSS styles into HTML tags",
      "Compressing large image files"
    ],
    correctAnswer: "Repeating a block of code while a condition holds",
    explanation: "Loops automate repetitive tasks by executing statements multiple times until a condition ends."
  },
  {
    category: "Programming",
    question: "Which data structure follows the Last-In, First-Out (LIFO) principle?",
    options: [
      "Queue",
      "Linked List",
      "Stack",
      "Graph"
    ],
    correctAnswer: "Stack",
    explanation: "A stack adds and removes items from the same top end, just like a stack of plates."
  },
  {
    category: "Internet & Tech",
    question: "What does HTTPS add on top of standard HTTP?",
    options: [
      "Faster Wi-Fi hardware speed",
      "Encryption and security via TLS/SSL",
      "Automatic image editing",
      "Offline browser storage"
    ],
    correctAnswer: "Encryption and security via TLS/SSL",
    explanation: "HTTPS encrypts data between your browser and the server to protect privacy and integrity."
  },
  {
    category: "Internet & Tech",
    question: "What is the primary job of DNS (Domain Name System)?",
    options: [
      "Blocking all pop-up ads",
      "Translating domain names into IP addresses",
      "Designing responsive page layouts",
      "Running JavaScript on the server"
    ],
    correctAnswer: "Translating domain names into IP addresses",
    explanation: "DNS acts like the internet's phonebook, converting readable URLs into numeric IP addresses."
  }
];

/* ==========================================================================
   SECTION 2: CONFIGURATION & CONSTANTS
   ========================================================================== */
const QUIZ_CONFIG = Object.freeze({
  questionsPerRound: 10,
  secondsPerQuestion: 15,
  autoAdvanceDelayMs: 1200,
  storageKeyHighScore: "techsprint_high_score",
  storageKeySound: "techsprint_sound_enabled",
  optionLetters: ["A", "B", "C", "D"],
  timerRingCircumference: 2 * Math.PI * 18,
  resultRingCircumference: 2 * Math.PI * 58
});

/* ==========================================================================
   SECTION 3: QUIZ STATE
   ========================================================================== */
const state = {
  questions: [],
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  incorrectCount: 0,
  timeoutCount: 0,
  timeRemaining: QUIZ_CONFIG.secondsPerQuestion,
  isAnswerLocked: false,
  isQuizActive: false,
  highScore: 0,
  soundEnabled: true,
  answerHistory: [],
  timerIntervalId: null,
  advanceTimeoutId: null,
  audioContext: null
};

/* ==========================================================================
   SECTION 4: DOM REFERENCES
   ========================================================================== */
const elements = {
  // Screens
  startScreen: document.getElementById("start-screen"),
  questionScreen: document.getElementById("question-screen"),
  resultsScreen: document.getElementById("results-screen"),

  // Header
  brandHomeBtn: document.getElementById("brand-home-btn"),
  headerHighScore: document.getElementById("header-high-score"),
  soundToggleBtn: document.getElementById("sound-toggle-btn"),
  soundIconOn: document.getElementById("sound-icon-on"),
  soundIconOff: document.getElementById("sound-icon-off"),

  // Start Screen
  startHighScore: document.getElementById("start-high-score"),
  startQuizBtn: document.getElementById("start-quiz-btn"),

  // Question Screen
  questionCounter: document.getElementById("question-counter"),
  questionCategory: document.getElementById("question-category"),
  currentScore: document.getElementById("current-score"),
  timerBadge: document.getElementById("timer-badge"),
  timerValue: document.getElementById("timer-value"),
  timerRingProgress: document.getElementById("timer-ring-progress"),
  progressBarContainer: document.getElementById("progress-bar-container"),
  progressBarFill: document.getElementById("progress-bar-fill"),
  questionContent: document.getElementById("question-content"),
  questionText: document.getElementById("question-text"),
  optionsContainer: document.getElementById("options-container"),
  feedbackBanner: document.getElementById("feedback-banner"),
  feedbackTitle: document.getElementById("feedback-title"),
  feedbackExplanation: document.getElementById("feedback-explanation"),
  autoAdvanceNote: document.getElementById("auto-advance-note"),
  midRestartBtn: document.getElementById("mid-restart-btn"),

  // Results Screen
  newHighScoreBadge: document.getElementById("new-high-score-badge"),
  resultRingProgress: document.getElementById("result-ring-progress"),
  resultsPercentage: document.getElementById("results-percentage"),
  resultsTitle: document.getElementById("results-title"),
  performanceMessage: document.getElementById("performance-message"),
  finalScore: document.getElementById("final-score"),
  correctCount: document.getElementById("correct-count"),
  incorrectCount: document.getElementById("incorrect-count"),
  timeoutSubtext: document.getElementById("timeout-subtext"),
  resultsHighScore: document.getElementById("results-high-score"),
  restartQuizBtn: document.getElementById("restart-quiz-btn"),
  backHomeBtn: document.getElementById("back-home-btn"),
  toggleReviewBtn: document.getElementById("toggle-review-btn"),
  reviewChevron: document.getElementById("review-chevron"),
  reviewList: document.getElementById("review-list")
};

/* ==========================================================================
   SECTION 5: STORAGE & AUDIO HELPERS
   ========================================================================== */
function loadHighScore() {
  try {
    const raw = localStorage.getItem(QUIZ_CONFIG.storageKeyHighScore);
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.min(parsed, QUIZ_CONFIG.questionsPerRound);
    }
  } catch {
    // Ignore storage access errors (e.g. strict privacy modes)
  }
  return 0;
}

function saveHighScore(value) {
  try {
    localStorage.setItem(QUIZ_CONFIG.storageKeyHighScore, String(value));
  } catch {
    // Ignore storage access errors
  }
}

function loadSoundPreference() {
  try {
    const raw = localStorage.getItem(QUIZ_CONFIG.storageKeySound);
    if (raw === "false") {
      return false;
    }
  } catch {
    // Ignore storage access errors
  }
  return true;
}

function saveSoundPreference(enabled) {
  try {
    localStorage.setItem(QUIZ_CONFIG.storageKeySound, String(enabled));
  } catch {
    // Ignore storage access errors
  }
}

function getAudioContext() {
  if (!state.soundEnabled) {
    return null;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!state.audioContext) {
    state.audioContext = new AudioCtx();
  }
  if (state.audioContext.state === "suspended") {
    state.audioContext.resume().catch(() => {});
  }
  return state.audioContext;
}

function playTone(frequency, duration, type = "sine", volume = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  try {
    const startAt = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);

    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  } catch {
    // Audio playback failure should never disrupt the quiz
  }
}

function playSoundEffect(kind) {
  if (!state.soundEnabled) {
    return;
  }
  switch (kind) {
    case "click":
      playTone(540, 0.06, "triangle", 0.05);
      break;
    case "correct":
      playTone(523.25, 0.12, "sine", 0.08, 0);
      playTone(659.25, 0.14, "sine", 0.09, 0.07);
      playTone(783.99, 0.22, "sine", 0.09, 0.14);
      break;
    case "incorrect":
      playTone(260, 0.14, "sawtooth", 0.05, 0);
      playTone(196, 0.22, "sawtooth", 0.05, 0.1);
      break;
    case "timeout":
      playTone(330, 0.12, "triangle", 0.07, 0);
      playTone(247, 0.24, "triangle", 0.07, 0.11);
      break;
    case "complete":
      playTone(523.25, 0.12, "triangle", 0.07, 0);
      playTone(659.25, 0.12, "triangle", 0.07, 0.1);
      playTone(783.99, 0.14, "triangle", 0.07, 0.2);
      playTone(1046.5, 0.3, "triangle", 0.08, 0.3);
      break;
    default:
      break;
  }
}

/* ==========================================================================
   SECTION 6: PURE UTILITY FUNCTIONS
   ========================================================================== */
function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRoundQuestions(sourceQuestions, count) {
  return shuffleArray(sourceQuestions).slice(0, Math.min(count, sourceQuestions.length));
}

function getPerformanceFeedback(percentage) {
  if (percentage === 100) {
    return {
      title: "Flawless Victory!",
      message: "Perfect score! You dominated every question with speed and precision."
    };
  }
  if (percentage >= 80) {
    return {
      title: "Tech Whiz!",
      message: "Impressive command of core tech concepts. You are ready for the next level."
    };
  }
  if (percentage >= 60) {
    return {
      title: "Solid Performance!",
      message: "Strong fundamentals! A quick review of the missed items will get you to 100%."
    };
  }
  if (percentage >= 40) {
    return {
      title: "Good Effort!",
      message: "You are building momentum. Practice again to sharpen your accuracy and speed."
    };
  }
  return {
    title: "Keep Practicing!",
    message: "Every expert started here. Review the explanations below and take another sprint."
  };
}

/* ==========================================================================
   SECTION 7: TIMER & SCREEN MANAGEMENT
   ========================================================================== */
function clearAllTimers() {
  if (state.timerIntervalId !== null) {
    window.clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }
  if (state.advanceTimeoutId !== null) {
    window.clearTimeout(state.advanceTimeoutId);
    state.advanceTimeoutId = null;
  }
}

function showScreen(screenKey) {
  const screenMap = {
    start: elements.startScreen,
    question: elements.questionScreen,
    results: elements.resultsScreen
  };

  Object.entries(screenMap).forEach(([key, node]) => {
    const isActive = key === screenKey;
    node.classList.toggle("active", isActive);
    node.setAttribute("aria-hidden", String(!isActive));
  });
}

function updateHighScoreDisplays() {
  const text = `${state.highScore} / ${QUIZ_CONFIG.questionsPerRound}`;
  elements.headerHighScore.textContent = text;
  elements.startHighScore.textContent = text;
  elements.resultsHighScore.textContent = text;
}

function updateSoundToggleUI() {
  elements.soundToggleBtn.setAttribute("aria-pressed", String(state.soundEnabled));
  elements.soundToggleBtn.setAttribute(
    "aria-label",
    state.soundEnabled ? "Mute sound effects" : "Unmute sound effects"
  );
  elements.soundIconOn.classList.toggle("hidden", !state.soundEnabled);
  elements.soundIconOff.classList.toggle("hidden", state.soundEnabled);
}

function updateTimerUI(seconds) {
  const clamped = Math.max(0, seconds);
  elements.timerValue.textContent = String(clamped);

  const fraction = clamped / QUIZ_CONFIG.secondsPerQuestion;
  const offset = QUIZ_CONFIG.timerRingCircumference * (1 - fraction);
  elements.timerRingProgress.style.strokeDashoffset = String(offset);

  elements.timerBadge.classList.toggle("warning", clamped <= 7 && clamped > 4);
  elements.timerBadge.classList.toggle("danger", clamped <= 4);
}

function startQuestionTimer() {
  clearAllTimers();
  state.timeRemaining = QUIZ_CONFIG.secondsPerQuestion;
  updateTimerUI(state.timeRemaining);

  state.timerIntervalId = window.setInterval(() => {
    if (!state.isQuizActive || state.isAnswerLocked) {
      clearAllTimers();
      return;
    }

    state.timeRemaining -= 1;
    updateTimerUI(state.timeRemaining);

    if (state.timeRemaining <= 0) {
      handleTimeout();
    }
  }, 1000);
}

/* ==========================================================================
   SECTION 8: QUIZ FLOW & INTERACTION LOGIC
   ========================================================================== */
function resetQuizState() {
  clearAllTimers();
  state.questions = buildRoundQuestions(QUESTIONS_DATA, QUIZ_CONFIG.questionsPerRound);
  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.incorrectCount = 0;
  state.timeoutCount = 0;
  state.timeRemaining = QUIZ_CONFIG.secondsPerQuestion;
  state.isAnswerLocked = false;
  state.isQuizActive = false;
  state.answerHistory = [];

  elements.currentScore.textContent = "0";
  elements.progressBarFill.style.width = "0%";
  elements.progressBarContainer.setAttribute("aria-valuenow", "0");
  elements.resultRingProgress.style.strokeDashoffset = String(QUIZ_CONFIG.resultRingCircumference);
  elements.newHighScoreBadge.classList.add("hidden");
  hideFeedback();
  collapseReviewList();
  updateTimerUI(QUIZ_CONFIG.secondsPerQuestion);
}

function startQuiz() {
  playSoundEffect("click");
  resetQuizState();
  state.isQuizActive = true;
  showScreen("question");
  renderCurrentQuestion();
}

function goHome() {
  playSoundEffect("click");
  clearAllTimers();
  state.isQuizActive = false;
  state.isAnswerLocked = false;
  updateHighScoreDisplays();
  showScreen("start");
}

function hideFeedback() {
  elements.feedbackBanner.className = "feedback-banner hidden";
  elements.feedbackTitle.textContent = "";
  elements.feedbackExplanation.textContent = "";
  elements.autoAdvanceNote.textContent = "Select an option before the timer ends";
}

function showFeedback(status, title, explanation) {
  elements.feedbackBanner.className = `feedback-banner feedback-${status}`;
  elements.feedbackTitle.textContent = title;
  elements.feedbackExplanation.textContent = explanation;
  elements.autoAdvanceNote.textContent =
    state.currentIndex + 1 < state.questions.length
      ? "Next question loading automatically..."
      : "Calculating your final results...";
}

function renderCurrentQuestion() {
  const total = state.questions.length;
  const currentQuestion = state.questions[state.currentIndex];

  if (!currentQuestion) {
    endQuiz();
    return;
  }

  state.isAnswerLocked = false;
  hideFeedback();

  // Header & Progress
  elements.questionCounter.textContent = `Question ${state.currentIndex + 1} of ${total}`;
  elements.questionCategory.textContent = currentQuestion.category;
  elements.currentScore.textContent = String(state.score);

  const progressPercent = Math.round(((state.currentIndex + 1) / total) * 100);
  elements.progressBarFill.style.width = `${progressPercent}%`;
  elements.progressBarContainer.setAttribute("aria-valuenow", String(progressPercent));

  // Retrigger subtle enter animation on question swap
  elements.questionContent.style.animation = "none";
  void elements.questionContent.offsetWidth;
  elements.questionContent.style.animation = "";

  // Question & Options
  elements.questionText.textContent = currentQuestion.question;
  elements.optionsContainer.innerHTML = "";

  currentQuestion.options.forEach((optionText, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-btn";
    button.dataset.optionValue = optionText;
    button.dataset.optionIndex = String(index);

    const keySpan = document.createElement("span");
    keySpan.className = "option-key";
    keySpan.textContent = QUIZ_CONFIG.optionLetters[index] || String(index + 1);

    const labelSpan = document.createElement("span");
    labelSpan.className = "option-label";
    labelSpan.textContent = optionText;

    const statusIcon = document.createElement("span");
    statusIcon.className = "option-status-icon";
    statusIcon.setAttribute("aria-hidden", "true");

    button.append(keySpan, labelSpan, statusIcon);
    button.addEventListener("click", () => handleAnswerSelection(optionText, button));
    elements.optionsContainer.appendChild(button);
  });

  startQuestionTimer();
}

function lockOptionsAndReveal(correctAnswer, selectedButton, isCorrect) {
  const buttons = elements.optionsContainer.querySelectorAll(".option-btn");
  buttons.forEach((btn) => {
    btn.disabled = true;
    const isThisCorrect = btn.dataset.optionValue === correctAnswer;
    const statusIcon = btn.querySelector(".option-status-icon");

    if (isThisCorrect) {
      btn.classList.add("correct");
      if (statusIcon) {
        statusIcon.textContent = "✓";
      }
    } else if (btn === selectedButton && !isCorrect) {
      btn.classList.add("incorrect");
      if (statusIcon) {
        statusIcon.textContent = "✕";
      }
    } else {
      btn.classList.add("muted");
    }
  });
}

function bumpScoreDisplay() {
  elements.currentScore.textContent = String(state.score);
  elements.currentScore.classList.remove("score-bump");
  void elements.currentScore.offsetWidth;
  elements.currentScore.classList.add("score-bump");
}

function scheduleNextStep() {
  clearAllTimers();
  state.advanceTimeoutId = window.setTimeout(() => {
    state.advanceTimeoutId = null;
    if (!state.isQuizActive) {
      return;
    }

    if (state.currentIndex + 1 < state.questions.length) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      endQuiz();
    }
  }, QUIZ_CONFIG.autoAdvanceDelayMs);
}

function handleAnswerSelection(selectedOption, selectedButton) {
  if (!state.isQuizActive || state.isAnswerLocked) {
    return;
  }

  state.isAnswerLocked = true;
  clearAllTimers();

  const currentQuestion = state.questions[state.currentIndex];
  const isCorrect = selectedOption === currentQuestion.correctAnswer;

  lockOptionsAndReveal(currentQuestion.correctAnswer, selectedButton, isCorrect);

  if (isCorrect) {
    state.score += 1;
    state.correctCount += 1;
    bumpScoreDisplay();
    playSoundEffect("correct");
    showFeedback("correct", "Correct!", currentQuestion.explanation);
  } else {
    state.incorrectCount += 1;
    playSoundEffect("incorrect");
    showFeedback("incorrect", "Incorrect", currentQuestion.explanation);
  }

  state.answerHistory.push({
    question: currentQuestion.question,
    selectedAnswer: selectedOption,
    correctAnswer: currentQuestion.correctAnswer,
    explanation: currentQuestion.explanation,
    status: isCorrect ? "correct" : "incorrect"
  });

  scheduleNextStep();
}

function handleTimeout() {
  if (!state.isQuizActive || state.isAnswerLocked) {
    return;
  }

  state.isAnswerLocked = true;
  clearAllTimers();

  const currentQuestion = state.questions[state.currentIndex];
  state.incorrectCount += 1;
  state.timeoutCount += 1;

  lockOptionsAndReveal(currentQuestion.correctAnswer, null, false);
  playSoundEffect("timeout");
  showFeedback("timeout", "Time's up!", currentQuestion.explanation);

  state.answerHistory.push({
    question: currentQuestion.question,
    selectedAnswer: null,
    correctAnswer: currentQuestion.correctAnswer,
    explanation: currentQuestion.explanation,
    status: "timeout"
  });

  scheduleNextStep();
}

/* ==========================================================================
   SECTION 9: RESULTS & ANSWER REVIEW
   ========================================================================== */
function collapseReviewList() {
  elements.reviewList.classList.add("hidden");
  elements.toggleReviewBtn.setAttribute("aria-expanded", "false");
  elements.reviewChevron.classList.remove("open");
}

function renderAnswerReview() {
  elements.reviewList.innerHTML = "";

  state.answerHistory.forEach((entry, index) => {
    const item = document.createElement("div");
    item.className = `review-item is-${entry.status}`;

    const header = document.createElement("div");
    header.className = "review-item-header";

    const qText = document.createElement("span");
    qText.className = "review-question";
    qText.textContent = `${index + 1}. ${entry.question}`;

    const badge = document.createElement("span");
    badge.className = "review-pill";
    badge.textContent =
      entry.status === "correct"
        ? "Correct"
        : entry.status === "timeout"
          ? "Timed Out"
          : "Incorrect";

    header.append(qText, badge);

    const meta = document.createElement("div");
    meta.className = "review-meta";

    const yourLine = document.createElement("span");
    const yourLabel = entry.selectedAnswer === null ? "No answer selected" : entry.selectedAnswer;
    yourLine.textContent = "Your answer: ";
    const yourStrong = document.createElement("strong");
    yourStrong.textContent = yourLabel;
    yourLine.appendChild(yourStrong);
    meta.appendChild(yourLine);

    if (entry.status !== "correct") {
      const correctLine = document.createElement("span");
      correctLine.textContent = "Correct answer: ";
      const correctStrong = document.createElement("strong");
      correctStrong.textContent = entry.correctAnswer;
      correctLine.appendChild(correctStrong);
      meta.appendChild(correctLine);
    }

    const noteLine = document.createElement("span");
    noteLine.textContent = entry.explanation;
    meta.appendChild(noteLine);

    item.append(header, meta);
    elements.reviewList.appendChild(item);
  });
}

function endQuiz() {
  clearAllTimers();
  state.isQuizActive = false;
  state.isAnswerLocked = true;

  const total = state.questions.length || QUIZ_CONFIG.questionsPerRound;
  const percentage = Math.round((state.score / total) * 100);
  const isNewHighScore = state.score > state.highScore;

  if (isNewHighScore) {
    state.highScore = state.score;
    saveHighScore(state.highScore);
  }

  const feedback = getPerformanceFeedback(percentage);
  elements.resultsTitle.textContent = feedback.title;
  elements.performanceMessage.textContent = feedback.message;
  elements.finalScore.textContent = `${state.score} / ${total}`;
  elements.correctCount.textContent = String(state.correctCount);
  elements.incorrectCount.textContent = String(state.incorrectCount);
  elements.resultsPercentage.textContent = `${percentage}%`;

  if (state.timeoutCount > 0) {
    const label = state.timeoutCount === 1 ? "timeout" : "timeouts";
    elements.timeoutSubtext.textContent = `(${state.timeoutCount} ${label})`;
    elements.timeoutSubtext.classList.remove("hidden");
  } else {
    elements.timeoutSubtext.classList.add("hidden");
  }

  elements.newHighScoreBadge.classList.toggle("hidden", !isNewHighScore);
  updateHighScoreDisplays();
  renderAnswerReview();
  collapseReviewList();

  showScreen("results");
  playSoundEffect("complete");

  // Animate accuracy ring after screen becomes visible
  elements.resultRingProgress.style.strokeDashoffset = String(QUIZ_CONFIG.resultRingCircumference);
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      const targetOffset = QUIZ_CONFIG.resultRingCircumference * (1 - percentage / 100);
      elements.resultRingProgress.style.strokeDashoffset = String(targetOffset);
    });
  });
}

/* ==========================================================================
   SECTION 10: EVENT LISTENERS & INITIALIZATION
   ========================================================================== */
function handleKeyboardShortcuts(event) {
  if (!state.isQuizActive || state.isAnswerLocked) {
    return;
  }

  if (event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  const key = event.key.toLowerCase();
  const keyToIndex = {
    "1": 0,
    "2": 1,
    "3": 2,
    "4": 3,
    a: 0,
    b: 1,
    c: 2,
    d: 3
  };

  if (!(key in keyToIndex)) {
    return;
  }

  const targetButton = elements.optionsContainer.querySelector(
    `.option-btn[data-option-index="${keyToIndex[key]}"]`
  );

  if (targetButton && !targetButton.disabled) {
    event.preventDefault();
    targetButton.click();
  }
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  saveSoundPreference(state.soundEnabled);
  updateSoundToggleUI();
  if (state.soundEnabled) {
    playSoundEffect("click");
  }
}

function toggleReviewList() {
  const isHidden = elements.reviewList.classList.contains("hidden");
  elements.reviewList.classList.toggle("hidden", !isHidden);
  elements.toggleReviewBtn.setAttribute("aria-expanded", String(isHidden));
  elements.reviewChevron.classList.toggle("open", isHidden);
}

function bindEvents() {
  elements.startQuizBtn.addEventListener("click", startQuiz);
  elements.restartQuizBtn.addEventListener("click", startQuiz);
  elements.midRestartBtn.addEventListener("click", startQuiz);
  elements.backHomeBtn.addEventListener("click", goHome);
  elements.brandHomeBtn.addEventListener("click", goHome);
  elements.soundToggleBtn.addEventListener("click", toggleSound);
  elements.toggleReviewBtn.addEventListener("click", toggleReviewList);
  document.addEventListener("keydown", handleKeyboardShortcuts);
}

function init() {
  state.highScore = loadHighScore();
  state.soundEnabled = loadSoundPreference();

  // Initialize SVG ring circumferences accurately
  elements.timerRingProgress.style.strokeDasharray = String(QUIZ_CONFIG.timerRingCircumference);
  elements.resultRingProgress.style.strokeDasharray = String(QUIZ_CONFIG.resultRingCircumference);
  elements.resultRingProgress.style.strokeDashoffset = String(QUIZ_CONFIG.resultRingCircumference);

  updateHighScoreDisplays();
  updateSoundToggleUI();
  updateTimerUI(QUIZ_CONFIG.secondsPerQuestion);
  bindEvents();
  showScreen("start");
}

init();
