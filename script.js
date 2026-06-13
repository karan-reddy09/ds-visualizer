/**
 * script.js — Data Structure Visualizer
 * -------------------------------------------------------
 * Currently implements: Stack Visualizer
 * Structured for future addition of:
 *   - Queue Visualizer  (see QUEUE section placeholder)
 *   - Linked List Visualizer (see LINKED LIST placeholder)
 * -------------------------------------------------------
 */

/* ============================================================
   SECTION 1 — GLOBAL STATE & CONSTANTS
   ============================================================ */

/** Maximum number of elements allowed on the stack */
const STACK_MAX_SIZE = 12;

/** Maximum number of elements allowed in the queue */
const QUEUE_MAX_SIZE = 10;

/** Maximum number of elements allowed in the linked list */
const LINKEDLIST_MAX_SIZE = 8;

/**
 * The stack data model.
 * Internal array: index 0 = bottom, last index = top.
 * @type {string[]}
 */
let stack = [];

/**
 * The queue data model.
 * Internal array: index 0 = front, last index = rear.
 * @type {string[]}
 */
let queue = [];

/**
 * The linked list data model.
 * @type {string[]}
 */
let linkedList = [];

/** Per-visualizer busy flags — only block conflicting remove ops, not push/enqueue/append */
let stackBusy = false;
let queueBusy = false;
let llBusy = false;

/** CSS animation duration fallback (matches --dur-slow + buffer) */
const ANIM_FALLBACK_MS = 500;

/**
 * Runs callback once when a specific removal animation finishes on an element.
 * Filters bubbled child animation events and uses a timeout fallback.
 * @param {HTMLElement} el
 * @param {string} animationName
 * @param {() => void} callback
 */
function onRemoveAnimationEnd(el, animationName, callback) {
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    el.removeEventListener('animationend', handler);
    clearTimeout(fallback);
    callback();
  };

  const handler = (e) => {
    if (e.target !== el || e.animationName !== animationName) return;
    finish();
  };

  el.addEventListener('animationend', handler);
  const fallback = setTimeout(finish, ANIM_FALLBACK_MS);
}

/** Message box auto-clear timer */
let msgTimer = null;

/** Queue message box auto-clear timer */
let queueMsgTimer = null;

/** Linked list message box auto-clear timer */
let llMsgTimer = null;


/* ============================================================
   SECTION 2 — DOM REFERENCES
   ============================================================ */

const stackContainer     = document.getElementById('stack-container');
const stackInput         = document.getElementById('stack-input');
const stackSizeDisplay   = document.getElementById('stack-size-display');
const stackTopDisplay    = document.getElementById('stack-top-display');
const capacityLabel      = document.getElementById('capacity-label');
const messageBox         = document.getElementById('message-box');

const queueVisualizer    = document.getElementById('queue-visualizer');
const queueTrack         = document.getElementById('queue-track');
const queueInput         = document.getElementById('queue-input');
const queueSizeDisplay   = document.getElementById('queue-size-display');
const queueFrontDisplay  = document.getElementById('queue-front-display');
const queueRearDisplay   = document.getElementById('queue-rear-display');
const queueCapacityLabel = document.getElementById('queue-capacity-label');
const queueMessageBox    = document.getElementById('queue-message-box');
const queueEmptyState    = document.getElementById('queue-empty-state');

const llVisualizer       = document.getElementById('linkedlist-visualizer');
const llTrack            = document.getElementById('ll-track');
const llInput            = document.getElementById('ll-input');
const llSizeDisplay      = document.getElementById('ll-size-display');
const llHeadDisplay      = document.getElementById('ll-head-display');
const llTailDisplay      = document.getElementById('ll-tail-display');
const llCapacityLabel    = document.getElementById('ll-capacity-label');
const llMessageBox       = document.getElementById('ll-message-box');
const llEmptyState       = document.getElementById('ll-empty-state');


/* ============================================================
   SECTION 3 — NAVIGATION
   ============================================================ */

/**
 * Opens the visualizer view for a given data structure.
 * Currently only 'stack' is active; add cases for future structures.
 * @param {'stack'|'queue'|'linkedlist'} type
 */
function openVisualizer(type) {
  if (type !== 'stack' && type !== 'queue' && type !== 'linkedlist' && type !== 'graph') return;

  // Hide home, show the selected visualizer section
  document.getElementById('home').classList.add('hidden');
  document.getElementById('visualizer').classList.toggle('hidden', type !== 'stack');
  queueVisualizer.classList.toggle('hidden', type !== 'queue');
  if (llVisualizer) llVisualizer.classList.toggle('hidden', type !== 'linkedlist');
  const gviz = document.getElementById('graph-visualizer');
  if (gviz) gviz.classList.toggle('hidden', type !== 'graph');

  // Update nav active state
  document.getElementById('nav-home').classList.remove('active');
  document.getElementById('nav-visualizer').classList.add('active');

  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // For graph: initialise canvas after it becomes visible (first time only)
  if (type === 'graph') {
    setTimeout(() => {
      if (!graphInitialized) {
        initGraph();
        graphInitialized = true;
      } else {
        resizeCanvas();
        renderGraph();
      }
    }, 50);
    return;
  }

  // Focus the input for immediate use
  let input = stackInput;
  if (type === 'queue') input = queueInput;
  if (type === 'linkedlist') input = llInput;
  setTimeout(() => input.focus(), 300);
}

/**
 * Returns to the home / card-menu view.
 */
function goHome() {
  document.getElementById('visualizer').classList.add('hidden');
  queueVisualizer.classList.add('hidden');
  if (llVisualizer) llVisualizer.classList.add('hidden');
  const gviz = document.getElementById('graph-visualizer');
  if (gviz) gviz.classList.add('hidden');
  document.getElementById('home').classList.remove('hidden');

  document.getElementById('nav-visualizer').classList.remove('active');
  document.getElementById('nav-home').classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Allow card to be opened via keyboard (Enter / Space)
document.getElementById('card-stack').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openVisualizer('stack');
  }
});

document.getElementById('card-queue').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openVisualizer('queue');
  }
});

document.getElementById('card-linkedlist').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openVisualizer('linkedlist');
  }
});

document.getElementById('card-graph').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openVisualizer('graph');
  }
});

// Nav link clicks
document.getElementById('nav-home').addEventListener('click', (e) => {
  e.preventDefault();
  goHome();
});
document.getElementById('nav-visualizer').addEventListener('click', (e) => {
  e.preventDefault();
  const gviz = document.getElementById('graph-visualizer');
  if (
    !document.getElementById('visualizer').classList.contains('hidden') ||
    !queueVisualizer.classList.contains('hidden') ||
    !llVisualizer.classList.contains('hidden') ||
    (gviz && !gviz.classList.contains('hidden'))
  ) return;
  openVisualizer('stack');
});


/* ============================================================
   SECTION 4 — STACK CORE OPERATIONS
   ============================================================ */

/**
 * PUSH — adds a value to the top of the stack.
 * Validates input, updates model, then calls renderStack().
 */
function pushElement() {
  const raw   = stackInput.value.trim();
  const value = raw === '' ? null : raw;

  // --- Validation ---
  if (value === null) {
    showMessage('⚠️ Please enter a value before pushing.', 'warning');
    stackInput.focus();
    return;
  }
  if (stack.length >= STACK_MAX_SIZE) {
    showMessage(`🚫 Stack is full! Max size is ${STACK_MAX_SIZE}.`, 'error');
    return;
  }

  // --- Update model ---
  stack.push(value);

  // --- Render & feedback ---
  renderStack('push');
  updateStats();
  showMessage(`✅ Pushed "${value}" onto the stack.`, 'success');

  // Clear input and re-focus
  stackInput.value = '';
  stackInput.focus();
}

/**
 * POP — removes the top element from the stack.
 * Animates the outgoing element, then updates model.
 */
function popElement() {
  if (stackBusy) return;
  if (stack.length === 0) {
    showMessage('⚠️ Stack is already empty. Nothing to pop!', 'warning');
    return;
  }

  const popped = stack.pop();
  updateStats();
  stackBusy = true;

  // Last child = visual top (column-reverse flex layout)
  const topEl = stackContainer.lastElementChild;
  if (topEl && topEl.classList.contains('stack-element')) {
    topEl.classList.add('removing');

    onRemoveAnimationEnd(topEl, 'slideOut', () => {
      renderStack('pop');
      showMessage(`🔼 Popped "${popped}" from the stack.`, 'warning');
      stackBusy = false;
    });
  } else {
    renderStack('pop');
    showMessage(`🔼 Popped "${popped}" from the stack.`, 'warning');
    stackBusy = false;
  }
}

/**
 * CLEAR — removes all elements from the stack with staggered animations.
 */
function clearStack() {
  if (stackBusy) return;
  if (stack.length === 0) {
    showMessage('ℹ️ Stack is already empty.', 'info');
    return;
  }

  stackBusy = true;
  stack = [];
  updateStats();
  const elements = Array.from(stackContainer.children);

  // Stagger the clearing animations from top to bottom
  elements.reverse().forEach((el, i) => {
    el.style.animationDelay = `${i * 50}ms`;
    el.classList.add('clearing');
  });

  const totalDuration = elements.length * 50 + ANIM_FALLBACK_MS;
  setTimeout(() => {
    renderStack('clear');
    showMessage('🗑️ Stack cleared.', 'info');
    stackBusy = false;
  }, totalDuration);
}


/* ============================================================
   SECTION 5 — RENDERING
   ============================================================ */

/**
 * Renders the current stack state into the DOM.
 * Fully re-renders on each call (simple and reliable for small stacks).
 *
 * @param {'push'|'pop'|'clear'|'init'} operation — which op triggered this render
 */
function renderStack(operation) {
  // On push, we avoid a full re-render to keep the slide-in animation
  // on only the new top element. For pop/clear we full-re-render after animation.
  if (operation === 'push') {
    // Only append the new top element
    const el = createStackElement(stack.length - 1, stack[stack.length - 1]);
    stackContainer.appendChild(el);
    // Refresh TOP label visibility (only last child)
    refreshTopLabels();
  } else {
    // Full re-render (pop / clear / init)
    stackContainer.innerHTML = '';
    stack.forEach((val, idx) => {
      const el = createStackElement(idx, val);
      // No entry animation for existing elements on re-render
      el.style.animation = 'none';
      stackContainer.appendChild(el);
    });
  }

}

/**
 * Creates a single stack element DOM node.
 * @param {number} index — 0-based index from bottom
 * @param {string} value — the element's value string
 * @returns {HTMLElement}
 */
function createStackElement(index, value) {
  const el = document.createElement('div');
  el.className    = 'stack-element';
  el.dataset.color = index % 6;  // cycles through 6 color variants
  el.setAttribute('role', 'listitem');
  el.setAttribute('aria-label', `Element at position ${index}: ${value}`);

  el.innerHTML = `
    <span class="el-index" aria-hidden="true">[${index}]</span>
    <span class="el-value">${escapeHtml(value)}</span>
    <span class="el-top-label" aria-hidden="true">TOP</span>
  `;

  return el;
}

/**
 * After a push, update which element shows the "TOP" badge.
 * The CSS already handles this via :last-child, but we keep this
 * for future use if the CSS approach changes.
 */
function refreshTopLabels() {
  // Handled by CSS: .stack-container .stack-element:last-child .el-top-label { opacity: 1; }
}

/**
 * Updates the stats panel (size, top element, capacity).
 */
function updateStats() {
  stackSizeDisplay.textContent = stack.length;
  stackTopDisplay.textContent  = stack.length > 0 ? stack[stack.length - 1] : '—';
  capacityLabel.textContent    = `${stack.length} / ${STACK_MAX_SIZE}`;

  // Brief pulse animation on stat cards to signal change
  ['stat-size', 'stat-top'].forEach(id => {
    const card = document.getElementById(id);
    card.classList.remove('pulse-stat');
    // Trigger reflow to restart animation
    void card.offsetWidth;
    card.classList.add('pulse-stat');
  });
}


/* ============================================================
   SECTION 6 — UI HELPERS
   ============================================================ */

/**
 * Shows a status message in the message box.
 * Auto-clears after 3 seconds.
 * @param {string} text    — message text
 * @param {'success'|'warning'|'error'|'info'} type
 */
function showMessage(text, type) {
  clearTimeout(msgTimer);
  messageBox.textContent  = text;
  messageBox.className    = `message-box msg-${type}`;

  msgTimer = setTimeout(() => {
    messageBox.textContent = '';
    messageBox.className   = 'message-box';
  }, 3000);
}

/**
 * Escapes HTML special characters to prevent XSS in element values.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Allows pressing Enter in the input field to trigger Push.
 */
stackInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') pushElement();
});


/* ============================================================
   SECTION 7 — INITIALISATION
   ============================================================ */

/**
 * Initialises the visualizer on page load.
 */
function init() {
  renderStack('init');
  updateStats();
  renderQueue('init');
  updateQueueStats();
  renderLinkedList('init');
  updateLinkedListStats();
  // Graph initialises lazily on first open (canvas must be visible)
}

/** Whether graph drag/resize listeners have been attached */
let graphInitialized = false;

init();


/* ============================================================
   SECTION 8 — QUIZ ENGINE
   ============================================================ */

/** 5 MCQ questions about stacks */
const QUIZ_QUESTIONS = [
  {
    q: 'What does LIFO stand for in the context of a Stack?',
    options: [
      'Last In, First Out',
      'Last In, Final Output',
      'Linear Input, First Output',
      'Least Index, First Out'
    ],
    correct: 0,
    explanation: 'LIFO = Last In, First Out. The most recently added element is always the first one removed — the defining rule of a Stack.'
  },
  {
    q: 'Which operation adds a new element to the top of a Stack?',
    options: ['Pop', 'Enqueue', 'Push', 'Insert'],
    correct: 2,
    explanation: 'Push adds a new element to the top of the stack. Pop removes the top element. Enqueue/Insert belong to queues and other structures.'
  },
  {
    q: 'What happens when you call Pop on an empty stack?',
    options: [
      'It returns 0',
      'It returns null and continues',
      'It causes a Stack Underflow error',
      'It adds a default element first'
    ],
    correct: 2,
    explanation: 'Calling Pop on an empty stack causes a Stack Underflow — an error indicating there are no elements to remove.'
  },
  {
    q: 'Which real-world scenario is the best example of a Stack?',
    options: [
      'People waiting in a queue at a bank',
      'A pile of plates in a cafeteria',
      'Cars moving through a tunnel',
      'Books arranged alphabetically on a shelf'
    ],
    correct: 1,
    explanation: 'A pile of plates is a perfect LIFO example — you add plates to the top and take from the top. Bank queues are FIFO (Queue), not LIFO.'
  },
  {
    q: 'What is the time complexity of the Peek (Top) operation on a Stack?',
    options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
    correct: 3,
    explanation: 'Peek/Top is O(1) — constant time. A stack always knows exactly where the top element is, so no traversal is needed.'
  }
];

/** 5 MCQ questions about queues */
const QUEUE_QUIZ_QUESTIONS = [
  {
    q: 'What does FIFO stand for in the context of a Queue?',
    options: ['First In, First Out', 'Fast Input, Fast Output', 'Final In, First Out', 'First Index, Final Output'],
    correct: 0,
    explanation: 'FIFO = First In, First Out. The earliest inserted element is removed before newer elements.'
  },
  {
    q: 'Which operation adds a new element to the rear of a Queue?',
    options: ['Push', 'Enqueue', 'Pop', 'Peek'],
    correct: 1,
    explanation: 'Enqueue adds an element to the rear of the queue. Dequeue removes from the front.'
  },
  {
    q: 'Which end of a Queue is used for removing elements?',
    options: ['Rear', 'Middle', 'Front', 'Top'],
    correct: 2,
    explanation: 'Queue elements leave from the front and enter at the rear.'
  },
  {
    q: 'Which real-world scenario is the best example of a Queue?',
    options: ['A pile of plates', 'Undo history in a text editor', 'People waiting at a ticket counter', 'Nested function calls'],
    correct: 2,
    explanation: 'People at a ticket counter are served in arrival order, which matches FIFO behavior.'
  },
  {
    q: 'What is the time complexity of Enqueue and Dequeue in a normal queue implementation?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n squared)'],
    correct: 0,
    explanation: 'With direct front and rear access, enqueue and dequeue are constant-time operations.'
  }
];

/** Quiz state */
let quizIndex    = 0;  // current question index
let quizScore    = 0;  // number of correct answers
let quizAnswered = false;
let quizResults  = []; // { correct: bool } per question
let currentQuizQuestions = QUIZ_QUESTIONS;
let currentQuizTitle = 'Stack Knowledge Quiz';
let currentQuizTopic = 'Stack';

/** Opens the quiz modal and resets state */
function openQuiz(questions = QUIZ_QUESTIONS, title = 'Stack Knowledge Quiz', topic = 'Stack') {
  currentQuizQuestions = questions;
  currentQuizTitle = title;
  currentQuizTopic = topic;

  quizIndex    = 0;
  quizScore    = 0;
  quizAnswered = false;
  quizResults  = [];

  const overlay = document.getElementById('quiz-overlay');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; // prevent background scroll

  // Show question card, hide score
  document.getElementById('quiz-question-card').style.display = '';
  document.getElementById('quiz-score-screen').classList.add('hidden');
  document.getElementById('quiz-modal-title').textContent = currentQuizTitle;
  document.querySelector('.score-denom').textContent = `/${currentQuizQuestions.length}`;

  renderQuestion();
}

/** Opens the queue quiz using the shared quiz modal */
function openQueueQuiz() {
  openQuiz(QUEUE_QUIZ_QUESTIONS, 'Queue Knowledge Quiz', 'Queue');
}

/** Closes the quiz modal */
function closeQuiz() {
  const overlay = document.getElementById('quiz-overlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/** Renders the current question into the modal */
function renderQuestion() {
  const q = currentQuizQuestions[quizIndex];
  quizAnswered = false;

  // Progress
  const pct = ((quizIndex) / currentQuizQuestions.length) * 100;
  document.getElementById('quiz-progress-fill').style.width = pct + '%';
  document.getElementById('quiz-progress-text').textContent =
    `Question ${quizIndex + 1} of ${currentQuizQuestions.length}`;

  // Question text
  document.getElementById('quiz-question-text').textContent = q.q;

  // Options
  const letters = ['A', 'B', 'C', 'D'];
  const optContainer = document.getElementById('quiz-options');
  optContainer.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.setAttribute('role', 'listitem');
    btn.setAttribute('aria-label', `Option ${letters[i]}: ${opt}`);
    btn.innerHTML = `
      <span class="option-letter">${letters[i]}</span>
      <span>${escapeHtml(opt)}</span>
    `;
    btn.addEventListener('click', () => handleAnswer(i));
    optContainer.appendChild(btn);
  });

  // Reset feedback and next button
  const fb = document.getElementById('quiz-feedback');
  fb.textContent = '';
  fb.className   = 'quiz-feedback';
  document.getElementById('btn-quiz-next').classList.add('hidden');
}

/** Handles a user selecting an answer option */
function handleAnswer(selectedIndex) {
  if (quizAnswered) return;
  quizAnswered = true;

  const q       = currentQuizQuestions[quizIndex];
  const isRight = selectedIndex === q.correct;
  if (isRight) quizScore++;
  quizResults.push({ correct: isRight, q: q.q, explanation: q.explanation });

  // Highlight options
  const buttons = document.querySelectorAll('.quiz-option');
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct)    btn.classList.add('correct');
    if (i === selectedIndex && !isRight) btn.classList.add('wrong');
  });

  // Feedback message
  const fb = document.getElementById('quiz-feedback');
  if (isRight) {
    fb.className   = 'quiz-feedback correct';
    fb.textContent = `✅ Correct! ${q.explanation}`;
  } else {
    fb.className   = 'quiz-feedback wrong';
    fb.textContent = `❌ Not quite. ${q.explanation}`;
  }

  // Show next / finish button
  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.classList.remove('hidden');
  nextBtn.textContent = quizIndex < currentQuizQuestions.length - 1
    ? 'Next Question →'
    : 'See Results 🎯';
}

/** Advances to the next question or shows the score screen */
function quizNext() {
  quizIndex++;
  if (quizIndex < currentQuizQuestions.length) {
    renderQuestion();
  } else {
    showScore();
  }
}

/** Renders the final score screen */
function showScore() {
  // Progress to 100%
  document.getElementById('quiz-progress-fill').style.width = '100%';
  document.getElementById('quiz-progress-text').textContent = 'Quiz Complete!';

  // Hide question card, show score screen
  document.getElementById('quiz-question-card').style.display  = 'none';
  document.getElementById('quiz-score-screen').classList.remove('hidden');

  // Score number
  document.getElementById('score-num').textContent = quizScore;

  // Emoji & message based on score
  const pct = quizScore / currentQuizQuestions.length;
  let emoji, title, msg;
  if      (pct === 1)   { emoji = '🏆'; title = 'Perfect Score!';     msg = `Outstanding! You have mastered the ${currentQuizTopic}.`; }
  else if (pct >= 0.8)  { emoji = '🎉'; title = 'Excellent Work!';    msg = `Great job! You clearly understand how ${currentQuizTopic.toLowerCase()}s work. Review any missed questions and try again!`; }
  else if (pct >= 0.6)  { emoji = '👍'; title = 'Good Effort!';       msg = 'Solid understanding! Re-read the learning section for the topics you missed.'; }
  else if (pct >= 0.4)  { emoji = '📖'; title = 'Keep Studying!';     msg = `You are on the right track. Revisit the "Learn About ${currentQuizTopic}s" section and try again!`; }
  else                   { emoji = '💡'; title = 'Just Getting Started'; msg = 'No worries! Read through the explanations carefully, then retake the quiz.'; }

  document.getElementById('score-emoji').textContent = emoji;
  document.getElementById('score-title').textContent = title;
  document.getElementById('score-msg').textContent   = msg;

  // Per-question breakdown
  const breakdown = document.getElementById('score-breakdown');
  breakdown.innerHTML = '';
  quizResults.forEach((r, i) => {
    const item = document.createElement('div');
    item.className = `breakdown-item ${r.correct ? 'pass' : 'fail'}`;
    item.innerHTML = `
      <span class="breakdown-icon">${r.correct ? '✅' : '❌'}</span>
      <div>
        <strong>Q${i + 1}:</strong>
        <span> ${escapeHtml(r.explanation)}</span>
      </div>
    `;
    breakdown.appendChild(item);
  });
}

/** Resets and replays the quiz */
function retakeQuiz() {
  openQuiz(currentQuizQuestions, currentQuizTitle, currentQuizTopic);
}

// Close modal on backdrop click
document.getElementById('quiz-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('quiz-overlay')) closeQuiz();
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.getElementById('quiz-overlay').classList.contains('open')) {
    closeQuiz();
  }
});


/* ============================================================
   SECTION 9 — QUEUE VISUALIZER (PLACEHOLDER)
   ============================================================
   TODO: Implement Queue Visualizer
   - Data model: let queue = [];
   - Operations: enqueueElement(), dequeueElement(), clearQueue()
   - UI: horizontal layout, front → back direction
   - Animations: slide in from right (enqueue), slide out from left (dequeue)
   ============================================================ */

/**
 * ENQUEUE - adds a value to the rear of the queue.
 */
function enqueueElement() {
  const raw = queueInput.value.trim();
  const value = raw === '' ? null : raw;

  if (value === null) {
    showQueueMessage('Please enter a value before enqueueing.', 'warning');
    queueInput.focus();
    return;
  }

  if (queue.length >= QUEUE_MAX_SIZE) {
    showQueueMessage(`Queue is full! Max size is ${QUEUE_MAX_SIZE}.`, 'error');
    return;
  }

  queue.push(value);
  renderQueue('enqueue');
  updateQueueStats();
  showQueueMessage(`Enqueued "${value}" at the rear.`, 'success');

  queueInput.value = '';
  queueInput.focus();
}

/**
 * DEQUEUE - removes the front element from the queue.
 */
function dequeueElement() {
  if (queueBusy) return;

  if (queue.length === 0) {
    showQueueMessage('Queue is already empty. Nothing to dequeue!', 'warning');
    return;
  }

  const removed = queue.shift();
  updateQueueStats();
  queueBusy = true;

  const frontEl = queueTrack.firstElementChild;
  if (frontEl && frontEl.classList.contains('queue-element')) {
    frontEl.classList.add('removing');
    onRemoveAnimationEnd(frontEl, 'queueSlideOut', () => {
      renderQueue('dequeue');
      showQueueMessage(`Dequeued "${removed}" from the front.`, 'warning');
      queueBusy = false;
    });
  } else {
    renderQueue('dequeue');
    showQueueMessage(`Dequeued "${removed}" from the front.`, 'warning');
    queueBusy = false;
  }
}

/**
 * CLEAR - removes all queue elements with staggered animations.
 */
function clearQueue() {
  if (queueBusy) return;

  if (queue.length === 0) {
    showQueueMessage('Queue is already empty.', 'info');
    return;
  }

  queueBusy = true;
  queue = [];
  updateQueueStats();
  const elements = Array.from(queueTrack.children);

  elements.forEach((el, i) => {
    el.style.animationDelay = `${i * 50}ms`;
    el.classList.add('clearing');
  });

  const totalDuration = elements.length * 50 + ANIM_FALLBACK_MS;
  setTimeout(() => {
    renderQueue('clear');
    showQueueMessage('Queue cleared.', 'info');
    queueBusy = false;
  }, totalDuration);
}

/**
 * Renders the current queue state into the DOM.
 * @param {'enqueue'|'dequeue'|'clear'|'init'} operation
 */
function renderQueue(operation) {
  if (operation === 'enqueue') {
    const el = createQueueElement(queue.length - 1, queue[queue.length - 1]);
    queueTrack.appendChild(el);
  } else {
    queueTrack.innerHTML = '';
    queue.forEach((val, idx) => {
      const el = createQueueElement(idx, val);
      el.style.animation = 'none';
      queueTrack.appendChild(el);
    });
  }

  refreshQueueLabels();
  queueEmptyState.classList.toggle('hidden', queue.length > 0);
}

/**
 * Creates a single queue element DOM node.
 * @param {number} index
 * @param {string} value
 * @returns {HTMLElement}
 */
function createQueueElement(index, value) {
  const el = document.createElement('div');
  el.className = 'queue-element';
  el.dataset.color = index % 6;
  el.setAttribute('role', 'listitem');
  el.setAttribute('aria-label', `Queue element at position ${index}: ${value}`);

  el.innerHTML = `
    <span class="queue-pos-label"></span>
    <span class="el-index" aria-hidden="true">[${index}]</span>
    <span class="el-value">${escapeHtml(value)}</span>
  `;

  return el;
}

/**
 * Updates Front/Rear badges after every queue render.
 */
function refreshQueueLabels() {
  const elements = Array.from(queueTrack.children);
  elements.forEach((el, index) => {
    const label = el.querySelector('.queue-pos-label');
    label.textContent = '';
    label.className = 'queue-pos-label';

    if (queue.length === 1) {
      label.textContent = 'FRONT / REAR';
      label.classList.add('front-rear');
    } else if (index === 0) {
      label.textContent = 'FRONT';
      label.classList.add('front');
    } else if (index === queue.length - 1) {
      label.textContent = 'REAR';
      label.classList.add('rear');
    }
  });
}

/**
 * Updates queue stats and capacity display.
 */
function updateQueueStats() {
  queueSizeDisplay.textContent = queue.length;
  queueFrontDisplay.textContent = queue.length > 0 ? queue[0] : '—';
  queueRearDisplay.textContent = queue.length > 0 ? queue[queue.length - 1] : '—';
  queueCapacityLabel.textContent = `${queue.length} / ${QUEUE_MAX_SIZE}`;

  ['q-stat-size', 'q-stat-front', 'q-stat-rear'].forEach(id => {
    const card = document.getElementById(id);
    card.classList.remove('pulse-stat');
    void card.offsetWidth;
    card.classList.add('pulse-stat');
  });
}

/**
 * Shows a status message in the queue message box.
 * @param {string} text
 * @param {'success'|'warning'|'error'|'info'} type
 */
function showQueueMessage(text, type) {
  clearTimeout(queueMsgTimer);
  queueMessageBox.textContent = text;
  queueMessageBox.className = `message-box msg-${type}`;

  queueMsgTimer = setTimeout(() => {
    queueMessageBox.textContent = '';
    queueMessageBox.className = 'message-box';
  }, 3000);
}

queueInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') enqueueElement();
});


/* ============================================================
   SECTION 10 — LINKED LIST VISUALIZER
   ============================================================ */

/** 5 MCQ questions about linked lists */
const LINKEDLIST_QUIZ_QUESTIONS = [
  {
    q: 'What is a distinguishing feature of a Linked List compared to an Array?',
    options: ['Fixed size', 'Contiguous memory allocation', 'Dynamic size and non-contiguous memory', 'Faster direct access to elements'],
    correct: 2,
    explanation: 'Linked lists dynamically allocate memory for each node as needed and do not require elements to be stored contiguously, unlike arrays.'
  },
  {
    q: 'In a singly linked list, what does the tail node point to?',
    options: ['The head node', 'Null', 'The previous node', 'Itself'],
    correct: 1,
    explanation: 'The tail node is the last node in a singly linked list, and its next pointer always points to Null (or None).'
  },
  {
    q: 'What is the time complexity to insert a new node at the head of a Linked List?',
    options: ['O(1)', 'O(n)', 'O(log n)', 'O(n squared)'],
    correct: 0,
    explanation: 'Inserting at the head is an O(1) operation because you only need to update the new node\'s pointer and the head reference.'
  },
  {
    q: 'If you want to delete a specific node by value in a singly linked list, what is the worst-case time complexity?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n squared)'],
    correct: 2,
    explanation: 'In the worst case (the element is at the end or not present), you must traverse the entire list, resulting in O(n) time complexity.'
  },
  {
    q: 'Which application typically uses a Linked List under the hood?',
    options: ['A database index (B-tree)', 'Hash table chaining', 'A completely static lookup table', 'Direct memory addressing'],
    correct: 1,
    explanation: 'Hash tables commonly use linked lists for chaining to handle collisions.'
  }
];

function openLinkedListQuiz() {
  openQuiz(LINKEDLIST_QUIZ_QUESTIONS, 'Linked List Knowledge Quiz', 'Linked List');
}

/**
 * APPEND - adds a value to the end of the linked list.
 */
function appendNode() {
  const raw = llInput.value.trim();
  const value = raw === '' ? null : raw;

  if (value === null) {
    showLLMessage('Please enter a value before appending.', 'warning');
    llInput.focus();
    return;
  }

  if (linkedList.length >= LINKEDLIST_MAX_SIZE) {
    showLLMessage(`List is full! Max size is ${LINKEDLIST_MAX_SIZE}.`, 'error');
    return;
  }

  linkedList.push(value);
  renderLinkedList('append');
  updateLinkedListStats();
  showLLMessage(`Appended "${value}" to the list.`, 'success');

  llInput.value = '';
  llInput.focus();
}

/**
 * DELETE - removes a specific node by value.
 */
function deleteNode() {
  if (llBusy) return;

  const raw = llInput.value.trim();
  const value = raw === '' ? null : raw;

  if (linkedList.length === 0) {
    showLLMessage('List is empty. Nothing to delete!', 'warning');
    return;
  }

  if (value === null) {
    showLLMessage('Please enter a value to delete.', 'warning');
    llInput.focus();
    return;
  }

  const index = linkedList.indexOf(value);
  if (index === -1) {
    showLLMessage(`Value "${value}" not found in the list.`, 'error');
    return;
  }

  linkedList.splice(index, 1);
  console.log('[LL] deleteNode: removed index', index, 'value', value, '| new list:', [...linkedList]);
  llBusy = true;

  const nodeWrappers = Array.from(llTrack.children);
  const targetWrapper = nodeWrappers[index];

  if (targetWrapper && targetWrapper.classList.contains('ll-node-wrapper')) {
    targetWrapper.classList.add('removing');

    onRemoveAnimationEnd(targetWrapper, 'fadeScaleOut', () => {
      renderLinkedList('delete');
      updateLinkedListStats();
      showLLMessage(`Deleted "${value}" from the list.`, 'warning');
      llBusy = false;
    });
  } else {
    renderLinkedList('delete');
    updateLinkedListStats();
    showLLMessage(`Deleted "${value}" from the list.`, 'warning');
    llBusy = false;
  }

  llInput.value = '';
}

/**
 * DELETE FIRST NODE - removes the head node from the linked list.
 */
function deleteFirstNode() {
  if (llBusy) return;

  if (linkedList.length === 0) {
    showLLMessage('List is empty. Nothing to delete!', 'warning');
    return;
  }

  const removed = linkedList[0];
  linkedList.shift();
  console.log('[LL] deleteFirstNode: removed', removed, '| new list:', [...linkedList]);

  llBusy = true;

  const nodeWrappers = Array.from(llTrack.children);
  const targetWrapper = nodeWrappers[0];

  if (targetWrapper && targetWrapper.classList.contains('ll-node-wrapper')) {
    targetWrapper.classList.add('removing');
    onRemoveAnimationEnd(targetWrapper, 'fadeScaleOut', () => {
      renderLinkedList('delete');
      updateLinkedListStats();
      showLLMessage(`Deleted head node "${removed}" from the list.`, 'warning');
      llBusy = false;
    });
  } else {
    renderLinkedList('delete');
    updateLinkedListStats();
    showLLMessage(`Deleted head node "${removed}" from the list.`, 'warning');
    llBusy = false;
  }
}

/**
 * DELETE LAST NODE - removes the tail node from the linked list.
 */
function deleteLastNode() {
  if (llBusy) return;

  if (linkedList.length === 0) {
    showLLMessage('List is empty. Nothing to delete!', 'warning');
    return;
  }

  const removed = linkedList[linkedList.length - 1];
  linkedList.pop();
  console.log('[LL] deleteLastNode: removed', removed, '| new list:', [...linkedList]);

  llBusy = true;

  const nodeWrappers = Array.from(llTrack.children);
  const targetWrapper = nodeWrappers[nodeWrappers.length - 1];

  if (targetWrapper && targetWrapper.classList.contains('ll-node-wrapper')) {
    targetWrapper.classList.add('removing');
    onRemoveAnimationEnd(targetWrapper, 'fadeScaleOut', () => {
      renderLinkedList('delete');
      updateLinkedListStats();
      showLLMessage(`Deleted tail node "${removed}" from the list.`, 'warning');
      llBusy = false;
    });
  } else {
    renderLinkedList('delete');
    updateLinkedListStats();
    showLLMessage(`Deleted tail node "${removed}" from the list.`, 'warning');
    llBusy = false;
  }
}

/**
 * CLEAR - removes all nodes immediately (data + DOM) then shows empty state.
 */
function clearLinkedList() {
  if (llBusy) return;

  if (linkedList.length === 0) {
    showLLMessage('List is already empty.', 'info');
    return;
  }

  console.log('[LL] clearLinkedList: clearing', linkedList.length, 'nodes');

  // Clear data model first
  linkedList = [];

  // Immediately wipe the DOM — no stale nodes left behind
  llTrack.innerHTML = '';

  // Update stats and empty state right away
  updateLinkedListStats();
  llEmptyState.classList.remove('hidden');

  showLLMessage('Linked list cleared.', 'info');
  console.log('[LL] clearLinkedList: done — track children:', llTrack.children.length);
}

/**
 * Renders the current linked list state into the DOM.
 */
function renderLinkedList(operation) {
  if (operation === 'append') {
    // Re-render completely for simplicity to maintain arrows easily
    llTrack.innerHTML = '';
    linkedList.forEach((val, idx) => {
      const isLast = idx === linkedList.length - 1;
      const el = createLinkedListNode(idx, val, isLast);
      if (idx !== linkedList.length - 1) {
          el.style.animation = 'none';
      }
      llTrack.appendChild(el);
    });
  } else {
    llTrack.innerHTML = '';
    linkedList.forEach((val, idx) => {
      const isLast = idx === linkedList.length - 1;
      const el = createLinkedListNode(idx, val, isLast);
      el.style.animation = 'none';
      llTrack.appendChild(el);
    });
  }

  llEmptyState.classList.toggle('hidden', linkedList.length > 0);
}

/**
 * Creates a single linked list node wrapper (Node + Pointer Arrow).
 */
function createLinkedListNode(index, value, isLast) {
  const wrapper = document.createElement('div');
  wrapper.className = 'll-node-wrapper';

  const nodeEl = document.createElement('div');
  nodeEl.className = 'll-node';
  nodeEl.dataset.color = index % 6;
  nodeEl.setAttribute('role', 'listitem');
  nodeEl.setAttribute('aria-label', `Node ${index}: ${value}`);
  
  let labels = '';
  if (index === 0 && index === linkedList.length - 1) {
    labels = `<div class="ll-head-label">HEAD / TAIL</div>`;
  } else if (index === 0) {
    labels = `<div class="ll-head-label">HEAD</div>`;
  } else if (index === linkedList.length - 1) {
    labels = `<div class="ll-tail-label">TAIL</div>`;
  }

  nodeEl.innerHTML = `
    ${labels}
    <div class="ll-node-val">${escapeHtml(value)}</div>
    <div class="ll-node-ptr ${isLast ? 'null-ptr' : ''}">${isLast ? 'null' : '*'}</div>
  `;

  wrapper.appendChild(nodeEl);

  if (!isLast) {
    const arrow = document.createElement('div');
    arrow.className = 'll-pointer';
    arrow.innerHTML = '➜';
    wrapper.appendChild(arrow);
  }

  return wrapper;
}

/**
 * Updates linked list stats.
 */
function updateLinkedListStats() {
  llSizeDisplay.textContent = linkedList.length;
  llHeadDisplay.textContent = linkedList.length > 0 ? linkedList[0] : '—';
  llTailDisplay.textContent = linkedList.length > 0 ? linkedList[linkedList.length - 1] : '—';
  llCapacityLabel.textContent = `${linkedList.length} / ${LINKEDLIST_MAX_SIZE}`;

  ['ll-stat-size', 'll-stat-head', 'll-stat-tail'].forEach(id => {
    const card = document.getElementById(id);
    card.classList.remove('pulse-stat');
    void card.offsetWidth;
    card.classList.add('pulse-stat');
  });
}

/**
 * Shows a status message in the linked list message box.
 */
function showLLMessage(text, type) {
  clearTimeout(llMsgTimer);
  llMessageBox.textContent = text;
  llMessageBox.className = `message-box msg-${type}`;

  llMsgTimer = setTimeout(() => {
    llMessageBox.textContent = '';
    llMessageBox.className = 'message-box';
  }, 3000);
}

llInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') appendNode();
});


/* ============================================================
   SECTION 11 — GRAPH VISUALIZER
   ============================================================ */

/* ── DOM References ── */
const graphCanvas      = document.getElementById('graph-canvas');
const graphCtx         = graphCanvas ? graphCanvas.getContext('2d') : null;
const graphAlgoSelect  = document.getElementById('graph-algo-select');
const graphStartSelect = document.getElementById('graph-start-select');
const graphMsgBox      = document.getElementById('graph-message-box');
const graphDsDisplay   = document.getElementById('graph-ds-display');
const graphDsLabel     = document.getElementById('graph-ds-label');
const graphDsContent   = document.getElementById('graph-ds-content');
const graphStepCounter = document.getElementById('graph-step-counter');
const gStepsDisplay    = document.getElementById('g-steps-display');
const gVisitedDisplay  = document.getElementById('g-visited-display');
const stepBadge        = document.getElementById('step-badge');
const stepAlgoTag      = document.getElementById('step-algo-tag');
const stepExplanation  = document.getElementById('step-explanation');
const traversalOrder   = document.getElementById('traversal-order');
const dijkstraSection  = document.getElementById('dijkstra-section');
const dijkstraTbody    = document.getElementById('dijkstra-tbody');
const speedLabel       = document.getElementById('speed-value-label');
const pauseLabel       = document.getElementById('pause-btn-label');
const graphAlgoInfoTitle = document.getElementById('graph-algo-info-title');
const graphAlgoInfoList  = document.getElementById('graph-algo-info-list');

/* ── Graph State ── */
let graphMsgTimer = null;

/** @type {Array<{id:string,label:string,x:number,y:number,state:string}>} */
let graphNodes = [];

/** @type {Array<{from:string,to:string,weight:number,state:string}>} */
let graphEdges = [];

/** Steps generated by the current algorithm */
let graphSteps = [];
let graphCurrentStep = -1;
let graphIsPlaying = false;
let graphAnimTimer  = null;
let graphSpeedMs    = 900; // ms per step

/** Drag state */
let dragNode = null;
let dragOffX = 0, dragOffY = 0;
let canvasRect = null;

/* ── Predefined Graph Layout ── */
function buildDefaultGraph() {
  // 10 nodes, nicely spaced in the canvas (set after canvas sizing)
  graphNodes = [
    { id:'A', label:'A', x:0.15, y:0.25, state:'unvisited' },
    { id:'B', label:'B', x:0.38, y:0.12, state:'unvisited' },
    { id:'C', label:'C', x:0.62, y:0.12, state:'unvisited' },
    { id:'D', label:'D', x:0.15, y:0.60, state:'unvisited' },
    { id:'E', label:'E', x:0.38, y:0.48, state:'unvisited' },
    { id:'F', label:'F', x:0.62, y:0.48, state:'unvisited' },
    { id:'G', label:'G', x:0.85, y:0.30, state:'unvisited' },
    { id:'H', label:'H', x:0.38, y:0.82, state:'unvisited' },
    { id:'I', label:'I', x:0.62, y:0.82, state:'unvisited' },
    { id:'J', label:'J', x:0.85, y:0.70, state:'unvisited' },
  ];

  // 15 weighted undirected edges
  graphEdges = [
    { from:'A', to:'B', weight:4,  state:'normal' },
    { from:'A', to:'D', weight:3,  state:'normal' },
    { from:'B', to:'C', weight:5,  state:'normal' },
    { from:'B', to:'E', weight:6,  state:'normal' },
    { from:'C', to:'F', weight:2,  state:'normal' },
    { from:'C', to:'G', weight:8,  state:'normal' },
    { from:'D', to:'E', weight:7,  state:'normal' },
    { from:'D', to:'H', weight:4,  state:'normal' },
    { from:'E', to:'F', weight:3,  state:'normal' },
    { from:'E', to:'H', weight:5,  state:'normal' },
    { from:'F', to:'G', weight:6,  state:'normal' },
    { from:'F', to:'I', weight:4,  state:'normal' },
    { from:'G', to:'J', weight:3,  state:'normal' },
    { from:'H', to:'I', weight:2,  state:'normal' },
    { from:'I', to:'J', weight:5,  state:'normal' },
  ];
}

/* Build adjacency list */
function buildAdjList() {
  const adj = {};
  graphNodes.forEach(n => adj[n.id] = []);
  graphEdges.forEach(e => {
    adj[e.from].push({ node: e.to,   weight: e.weight });
    adj[e.to].push(  { node: e.from, weight: e.weight });
  });
  return adj;
}

/* ── Canvas Sizing ── */
function resizeCanvas() {
  if (!graphCanvas) return;
  const wrap = graphCanvas.parentElement;
  const w = wrap.clientWidth || 700;
  const h = 420;
  graphCanvas.width  = w;
  graphCanvas.height = h;
}

/* ── Node colours by state ── */
const NODE_COLORS = {
  unvisited: { fill:'#1e293b', stroke:'#3b82f6', text:'#94a3b8' },
  queued:    { fill:'#78350f', stroke:'#f59e0b', text:'#fde68a' },
  current:   { fill:'#164e63', stroke:'#06b6d4', text:'#cffafe' },
  visited:   { fill:'#064e3b', stroke:'#10b981', text:'#a7f3d0' },
  path:      { fill:'#3b0764', stroke:'#8b5cf6', text:'#e9d5ff' },
};

/* ── Edge colours ── */
const EDGE_COLORS = {
  normal:      'rgba(148,163,184,0.25)',
  highlighted: '#f59e0b',
  relaxed:     '#10b981',
  path:        '#8b5cf6',
};

/* ── Render the Graph ── */
function renderGraph() {
  if (!graphCtx) return;
  const W = graphCanvas.width;
  const H = graphCanvas.height;
  const ctx = graphCtx;

  // Clear
  ctx.clearRect(0, 0, W, H);

  // Background grid dots
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 20; x < W; x += 40) {
    for (let y = 20; y < H; y += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw edges
  graphEdges.forEach(edge => {
    const fromNode = graphNodes.find(n => n.id === edge.from);
    const toNode   = graphNodes.find(n => n.id === edge.to);
    if (!fromNode || !toNode) return;

    const fx = fromNode.x * W;
    const fy = fromNode.y * H;
    const tx = toNode.x   * W;
    const ty = toNode.y   * H;

    const color = EDGE_COLORS[edge.state] || EDGE_COLORS.normal;
    const isHighlighted = edge.state !== 'normal';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth   = isHighlighted ? 3 : 1.5;
    if (!isHighlighted) {
      ctx.setLineDash([5, 5]);
    }
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Weight label
    const midX = (fx + tx) / 2;
    const midY = (fy + ty) / 2;
    const dx = tx - fx, dy = ty - fy;
    const len = Math.sqrt(dx*dx + dy*dy) || 1;
    const offX = (-dy / len) * 12;
    const offY = (dx  / len) * 12;

    ctx.save();
    ctx.fillStyle = isHighlighted ? color : 'rgba(100,116,139,0.9)';
    ctx.font = `bold ${isHighlighted ? 12 : 10}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,.8)';
    ctx.shadowBlur  = 4;
    ctx.fillText(edge.weight, midX + offX, midY + offY);
    ctx.restore();
  });

  // Draw nodes
  const NODE_R = Math.min(W, H) < 500 ? 20 : 26;
  graphNodes.forEach(node => {
    const cx = node.x * W;
    const cy = node.y * H;
    const colors = NODE_COLORS[node.state] || NODE_COLORS.unvisited;

    // Glow for active states
    if (node.state === 'current' || node.state === 'path') {
      ctx.save();
      ctx.shadowColor = colors.stroke;
      ctx.shadowBlur  = 20;
      ctx.beginPath();
      ctx.arc(cx, cy, NODE_R, 0, Math.PI * 2);
      ctx.fillStyle = colors.fill;
      ctx.fill();
      ctx.restore();
    }

    // Node circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, NODE_R, 0, Math.PI * 2);
    ctx.fillStyle = colors.fill;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = node.state === 'current' ? 3 : 2;
    ctx.stroke();
    ctx.restore();

    // Label
    ctx.save();
    ctx.fillStyle = colors.text;
    ctx.font = `bold 14px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, cx, cy - 1);
    ctx.restore();

    // Distance label for Dijkstra
    if (node.dist !== undefined) {
      const distText = node.dist === Infinity ? '∞' : String(node.dist);
      ctx.save();
      ctx.fillStyle = node.state === 'path' ? '#e9d5ff' : '#fbbf24';
      ctx.font = `bold 10px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(distText, cx, cy + NODE_R + 3);
      ctx.restore();
    }
  });
}

/* ── Algorithm: Generate BFS Steps ── */
function generateBFSSteps(startId) {
  const adj = buildAdjList();
  const steps = [];
  const visited = new Set();
  const queue   = [startId];
  visited.add(startId);

  // Initial state
  steps.push({
    nodeStates: Object.fromEntries(graphNodes.map(n => [n.id, n.id === startId ? 'queued' : 'unvisited'])),
    edgeStates: Object.fromEntries(graphEdges.map((e,i) => [i, 'normal'])),
    queue: [...queue],
    visited: [...visited],
    explanation: `Step 1: Initialize BFS. Source node <strong>${startId}</strong> is added to the queue. All other nodes are unvisited.`,
    traversed: [],
  });

  const traversed = [];

  while (queue.length > 0) {
    const cur = queue.shift();
    traversed.push(cur);

    // Mark current
    const ns1 = buildNodeStates(visited, cur, queue, traversed);
    const es1 = buildEdgeStates(steps[steps.length-1].edgeStates);
    steps.push({
      nodeStates: ns1,
      edgeStates: es1,
      queue: [...queue],
      visited: [...visited],
      traversed: [...traversed],
      explanation: `Dequeued node <strong>${cur}</strong>. Exploring its unvisited neighbours.`,
    });

    const neighbours = (adj[cur] || []).sort((a,b) => a.node.localeCompare(b.node));
    for (const { node: nb } of neighbours) {
      if (!visited.has(nb)) {
        visited.add(nb);
        queue.push(nb);

        const edgeIdx = findEdgeIndex(cur, nb);
        const ns2 = buildNodeStates(visited, cur, queue, traversed);
        const es2 = { ...es1 };
        if (edgeIdx >= 0) es2[edgeIdx] = 'highlighted';

        steps.push({
          nodeStates: ns2,
          edgeStates: es2,
          queue: [...queue],
          visited: [...visited],
          traversed: [...traversed],
          explanation: `Discovered neighbour <strong>${nb}</strong> from <strong>${cur}</strong>. Added ${nb} to queue.`,
        });
      }
    }
  }

  // Final state — all visited
  const finalNS = Object.fromEntries(graphNodes.map(n => [n.id, visited.has(n.id) ? 'visited' : 'unvisited']));
  steps.push({
    nodeStates: finalNS,
    edgeStates: Object.fromEntries(graphEdges.map((e,i) => [i, steps[steps.length-1].edgeStates[i] || 'normal'])),
    queue: [],
    visited: [...visited],
    traversed: [...traversed],
    explanation: `BFS Complete! Traversal order: <strong>${traversed.join(' → ')}</strong>. All reachable nodes visited.`,
  });

  return steps;
}

/* ── Algorithm: Generate DFS Steps ── */
function generateDFSSteps(startId) {
  const adj = buildAdjList();
  const steps = [];
  const visited = new Set();
  const stack   = [startId];
  const traversed = [];

  steps.push({
    nodeStates: Object.fromEntries(graphNodes.map(n => [n.id, n.id === startId ? 'queued' : 'unvisited'])),
    edgeStates: Object.fromEntries(graphEdges.map((e,i) => [i, 'normal'])),
    stack: [...stack],
    visited: new Set(),
    traversed: [],
    explanation: `Step 1: Initialize DFS. Push source node <strong>${startId}</strong> onto the stack.`,
  });

  while (stack.length > 0) {
    const cur = stack.pop();
    if (visited.has(cur)) continue;
    visited.add(cur);
    traversed.push(cur);

    const ns = buildNodeStatesDFS(visited, cur, stack, traversed);
    const es = Object.fromEntries(graphEdges.map((e,i) => [i, 'normal']));
    steps.push({
      nodeStates: ns,
      edgeStates: es,
      stack: [...stack],
      visited: new Set(visited),
      traversed: [...traversed],
      explanation: `Popped <strong>${cur}</strong> from stack. Marking as visited and exploring neighbours.`,
    });

    const neighbours = (adj[cur] || []).sort((a,b) => b.node.localeCompare(a.node)); // reverse for correct DFS order
    for (const { node: nb } of neighbours) {
      if (!visited.has(nb)) {
        stack.push(nb);
        const edgeIdx = findEdgeIndex(cur, nb);
        const ns2 = buildNodeStatesDFS(visited, cur, stack, traversed);
        const es2 = { ...es };
        if (edgeIdx >= 0) es2[edgeIdx] = 'highlighted';
        steps.push({
          nodeStates: ns2,
          edgeStates: es2,
          stack: [...stack],
          visited: new Set(visited),
          traversed: [...traversed],
          explanation: `Discovered unvisited neighbour <strong>${nb}</strong> of <strong>${cur}</strong>. Pushed <strong>${nb}</strong> onto the stack.`,
        });
      }
    }
  }

  const finalNS = Object.fromEntries(graphNodes.map(n => [n.id, visited.has(n.id) ? 'visited' : 'unvisited']));
  steps.push({
    nodeStates: finalNS,
    edgeStates: Object.fromEntries(graphEdges.map((e,i) => [i, 'normal'])),
    stack: [],
    visited: new Set(visited),
    traversed: [...traversed],
    explanation: `DFS Complete! Traversal order: <strong>${traversed.join(' → ')}</strong>.`,
  });

  return steps;
}

/* ── Algorithm: Generate Dijkstra Steps ── */
function generateDijkstraSteps(startId) {
  const adj = buildAdjList();
  const steps = [];
  const dist  = {};
  const prev  = {};
  const settled = new Set();

  graphNodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
  dist[startId] = 0;

  const distTable = () => JSON.parse(JSON.stringify(dist));
  const prevTable = () => JSON.parse(JSON.stringify(prev));

  steps.push({
    nodeStates: Object.fromEntries(graphNodes.map(n => [n.id, n.id === startId ? 'current' : 'unvisited'])),
    edgeStates: Object.fromEntries(graphEdges.map((e,i) => [i, 'normal'])),
    settled: new Set(),
    dist: distTable(),
    prev: prevTable(),
    explanation: `Initialize Dijkstra. Set distance of <strong>${startId}</strong> = 0, all others = ∞.`,
  });

  const nodeIds = graphNodes.map(n => n.id);

  while (settled.size < nodeIds.length) {
    // Pick min distance unvisited
    let u = null;
    let minD = Infinity;
    for (const id of nodeIds) {
      if (!settled.has(id) && dist[id] < minD) {
        minD = dist[id];
        u = id;
      }
    }
    if (u === null) break;

    settled.add(u);
    const ns = buildDijkstraNS(settled, u, dist);
    const es = Object.fromEntries(graphEdges.map((e,i) => [i, 'normal']));
    steps.push({
      nodeStates: ns,
      edgeStates: es,
      settled: new Set(settled),
      dist: distTable(),
      prev: prevTable(),
      explanation: `Selected node <strong>${u}</strong> (shortest known distance: <strong>${dist[u]}</strong>). Mark as settled.`,
    });

    const neighbours = (adj[u] || []).sort((a,b) => a.node.localeCompare(b.node));
    for (const { node: v, weight: w } of neighbours) {
      if (settled.has(v)) continue;
      const newDist = dist[u] + w;
      if (newDist < dist[v]) {
        const oldDist = dist[v];
        dist[v] = newDist;
        prev[v] = u;
        const edgeIdx = findEdgeIndex(u, v);
        const ns2 = buildDijkstraNS(settled, u, dist);
        const es2 = { ...es };
        if (edgeIdx >= 0) es2[edgeIdx] = 'relaxed';
        steps.push({
          nodeStates: ns2,
          edgeStates: es2,
          settled: new Set(settled),
          dist: distTable(),
          prev: prevTable(),
          explanation: `Edge relaxation: <strong>${u}→${v}</strong> (weight ${w}). New distance to ${v}: ${dist[u]} + ${w} = <strong>${newDist}</strong> (improved from ${oldDist === Infinity ? '∞' : oldDist}).`,
        });
      }
    }
  }

  // Highlight shortest path tree
  const pathEdgeState = {};
  graphEdges.forEach((e,i) => {
    const vPrev = prev[e.to];
    const uPrev = prev[e.from];
    if (vPrev === e.from || uPrev === e.to) {
      pathEdgeState[i] = 'path';
    } else {
      pathEdgeState[i] = 'normal';
    }
  });

  const finalNS = {};
  graphNodes.forEach(n => {
    finalNS[n.id] = dist[n.id] !== Infinity ? 'path' : 'unvisited';
  });
  finalNS[startId] = 'current';

  steps.push({
    nodeStates: finalNS,
    edgeStates: pathEdgeState,
    settled: new Set(settled),
    dist: distTable(),
    prev: prevTable(),
    explanation: `Dijkstra Complete! Shortest path tree highlighted in purple. All minimum distances from <strong>${startId}</strong> found.`,
  });

  return steps;
}

/* ── Helper: Find edge index ── */
function findEdgeIndex(a, b) {
  return graphEdges.findIndex(e =>
    (e.from === a && e.to === b) || (e.from === b && e.to === a)
  );
}

/* ── Helper: Build node states for BFS ── */
function buildNodeStates(visited, current, queue, traversed) {
  const ns = {};
  graphNodes.forEach(n => {
    if (n.id === current)        ns[n.id] = 'current';
    else if (visited.has(n.id)) ns[n.id] = 'visited';
    else if (queue.includes(n.id)) ns[n.id] = 'queued';
    else                         ns[n.id] = 'unvisited';
  });
  return ns;
}

/* ── Helper: Build node states for DFS ── */
function buildNodeStatesDFS(visited, current, stack, traversed) {
  const ns = {};
  graphNodes.forEach(n => {
    if (n.id === current)        ns[n.id] = 'current';
    else if (visited.has(n.id)) ns[n.id] = 'visited';
    else if (stack.includes(n.id)) ns[n.id] = 'queued';
    else                         ns[n.id] = 'unvisited';
  });
  return ns;
}

/* ── Helper: Build node states for Dijkstra ── */
function buildDijkstraNS(settled, current, dist) {
  const ns = {};
  graphNodes.forEach(n => {
    if (n.id === current)         ns[n.id] = 'current';
    else if (settled.has(n.id))  ns[n.id] = 'visited';
    else if (dist[n.id] < Infinity) ns[n.id] = 'queued';
    else                          ns[n.id] = 'unvisited';
  });
  return ns;
}

function buildEdgeStates(prev) {
  return prev ? { ...prev } : Object.fromEntries(graphEdges.map((e,i) => [i, 'normal']));
}

/* ── Apply a Step to the graph ── */
function applyStep(stepIdx) {
  if (stepIdx < 0 || stepIdx >= graphSteps.length) return;
  const step = graphSteps[stepIdx];

  // Apply node states + dist
  graphNodes.forEach(n => {
    n.state = step.nodeStates[n.id] || 'unvisited';
    n.dist  = step.dist ? step.dist[n.id] : undefined;
  });

  // Apply edge states
  graphEdges.forEach((e, i) => {
    e.state = step.edgeStates[i] || 'normal';
  });

  renderGraph();
  updateExplanationPanel(step, stepIdx);
  updateTraversalOrder(step);
  updateGraphDS(step);
  updateDijkstraTable(step);
  updateGraphStats(stepIdx);
}

/* ── Update step explanation ── */
function updateExplanationPanel(step, stepIdx) {
  if (!stepBadge) return;
  stepBadge.textContent = `Step ${stepIdx + 1}`;
  stepExplanation.classList.add('changing');
  setTimeout(() => {
    stepExplanation.innerHTML = step.explanation || '';
    stepExplanation.classList.remove('changing');
  }, 120);
}

/* ── Update traversal order display ── */
function updateTraversalOrder(step) {
  if (!traversalOrder) return;
  const t = step.traversed || [];
  if (t.length === 0) {
    traversalOrder.innerHTML = '<span class="traversal-empty">Not started yet</span>';
    return;
  }
  const algo = (graphAlgoSelect ? graphAlgoSelect.value : 'bfs');
  const cls  = algo === 'bfs' ? 'bfs-node' : algo === 'dfs' ? 'dfs-node' : 'dijk-node';
  traversalOrder.innerHTML = t.map((id, i) =>
    `${i > 0 ? '<span class="traversal-arrow">→</span>' : ''}<span class="traversal-node ${cls}">${id}</span>`
  ).join('');
}

/* ── Update queue/stack display ── */
function updateGraphDS(step) {
  if (!graphDsContent) return;
  const algo = graphAlgoSelect ? graphAlgoSelect.value : 'bfs';
  const ds = algo === 'dfs' ? (step.stack || []) : (step.queue || []);
  if (ds.length === 0) {
    graphDsContent.innerHTML = '<span class="graph-ds-empty">Empty</span>';
    return;
  }
  graphDsContent.innerHTML = ds.map((id, i) =>
    `<span class="graph-ds-pill${i === 0 ? ' current' : ''}">${id}</span>`
  ).join('');
}

/* ── Update Dijkstra table ── */
function updateDijkstraTable(step) {
  if (!dijkstraTbody) return;
  if (!step.dist) return;
  const { dist, prev, settled, nodeStates } = step;
  dijkstraTbody.innerHTML = '';
  graphNodes.forEach(n => {
    const tr = document.createElement('tr');
    const d = dist[n.id];
    const p = prev ? (prev[n.id] || '—') : '—';
    const state = nodeStates[n.id];
    if (state === 'current') tr.className = 'dijkstra-row-current';
    else if (state === 'visited') tr.className = 'dijkstra-row-settled';
    else if (state === 'path') tr.className = 'dijkstra-row-path';
    tr.innerHTML = `
      <td><strong>${n.id}</strong></td>
      <td><code>${d === Infinity ? '∞' : d}</code></td>
      <td>${p}</td>
    `;
    dijkstraTbody.appendChild(tr);
  });
}

/* ── Update stats ── */
function updateGraphStats(stepIdx) {
  if (!gStepsDisplay) return;
  gStepsDisplay.textContent = `${stepIdx + 1}`;
  graphStepCounter.textContent = `${stepIdx + 1} / ${graphSteps.length}`;
  const step = graphSteps[stepIdx];
  const visited = step.visited ? (step.visited instanceof Set ? step.visited.size : step.visited.length) : (step.settled ? step.settled.size : 0);
  gVisitedDisplay.textContent = visited;

  // Enable/disable buttons
  const btnPrev = document.getElementById('btn-graph-prev');
  const btnNext = document.getElementById('btn-graph-next');
  if (btnPrev) btnPrev.disabled = stepIdx <= 0;
  if (btnNext) btnNext.disabled = stepIdx >= graphSteps.length - 1;
}

/* ── Animation Controls ── */
function startGraphAnimation() {
  const algo  = graphAlgoSelect ? graphAlgoSelect.value : 'bfs';
  const start = graphStartSelect ? graphStartSelect.value : 'A';

  // Generate steps
  resetGraphState();
  if (algo === 'bfs') {
    graphSteps = generateBFSSteps(start);
    if (stepAlgoTag) stepAlgoTag.textContent = 'BFS';
    if (traversalOrder) {
      const lbl = document.getElementById('traversal-label');
      if (lbl) lbl.textContent = 'Traversal Order (BFS)';
    }
  } else if (algo === 'dfs') {
    graphSteps = generateDFSSteps(start);
    if (stepAlgoTag) stepAlgoTag.textContent = 'DFS';
    const lbl = document.getElementById('traversal-label');
    if (lbl) lbl.textContent = 'Traversal Order (DFS)';
  } else {
    graphSteps = generateDijkstraSteps(start);
    if (stepAlgoTag) stepAlgoTag.textContent = 'Dijkstra';
    if (dijkstraSection) dijkstraSection.classList.remove('hidden');
    const lbl = document.getElementById('traversal-label');
    if (lbl) lbl.textContent = 'Settled Nodes';
  }

  if (graphSteps.length === 0) return;

  graphCurrentStep = 0;
  applyStep(0);
  graphIsPlaying = true;

  // Enable pause button
  const pauseBtn = document.getElementById('btn-graph-pause');
  if (pauseBtn) pauseBtn.disabled = false;
  if (pauseLabel) pauseLabel.textContent = 'Pause';

  showGraphMessage(`Running ${algo.toUpperCase()} from node ${start}...`, 'info');
  playNextStep();
}

function playNextStep() {
  if (!graphIsPlaying) return;
  if (graphCurrentStep >= graphSteps.length - 1) {
    graphIsPlaying = false;
    const pauseBtn = document.getElementById('btn-graph-pause');
    if (pauseBtn) pauseBtn.disabled = true;
    showGraphMessage('Algorithm complete! Use Prev/Next to review steps.', 'success');
    return;
  }
  graphAnimTimer = setTimeout(() => {
    graphCurrentStep++;
    applyStep(graphCurrentStep);
    playNextStep();
  }, graphSpeedMs);
}

function pauseResumeGraphAnimation() {
  if (graphSteps.length === 0) return;
  if (graphIsPlaying) {
    graphIsPlaying = false;
    clearTimeout(graphAnimTimer);
    if (pauseLabel) pauseLabel.textContent = 'Resume';
    showGraphMessage('Paused. Use Prev/Next to step through manually.', 'warning');
  } else {
    graphIsPlaying = true;
    if (pauseLabel) pauseLabel.textContent = 'Pause';
    showGraphMessage('Resumed animation.', 'info');
    playNextStep();
  }
}

function resetGraphAnimation() {
  graphIsPlaying = false;
  clearTimeout(graphAnimTimer);
  graphSteps = [];
  graphCurrentStep = -1;
  resetGraphState();

  const pauseBtn = document.getElementById('btn-graph-pause');
  if (pauseBtn) pauseBtn.disabled = true;
  if (pauseLabel) pauseLabel.textContent = 'Pause';
  const btnPrev = document.getElementById('btn-graph-prev');
  const btnNext = document.getElementById('btn-graph-next');
  if (btnPrev) btnPrev.disabled = true;
  if (btnNext) btnNext.disabled = true;

  if (graphStepCounter) graphStepCounter.textContent = '0 / 0';
  if (gStepsDisplay)    gStepsDisplay.textContent = '—';
  if (gVisitedDisplay)  gVisitedDisplay.textContent = '0';
  if (traversalOrder)   traversalOrder.innerHTML = '<span class="traversal-empty">Not started yet</span>';
  if (graphDsContent)   graphDsContent.innerHTML = '<span class="graph-ds-empty">—</span>';
  if (dijkstraSection)  dijkstraSection.classList.add('hidden');
  if (dijkstraTbody)    dijkstraTbody.innerHTML = '';

  if (stepBadge)        stepBadge.textContent = 'Step 0';
  if (stepExplanation)  stepExplanation.innerHTML = 'Select an algorithm and press <strong>Start</strong> to begin. Drag nodes to rearrange the graph layout.';

  showGraphMessage('Reset complete.', 'info');
}

function resetGraphState() {
  graphNodes.forEach(n => { n.state = 'unvisited'; n.dist = undefined; });
  graphEdges.forEach(e => { e.state = 'normal'; });
  renderGraph();
}

function graphPrevStep() {
  if (graphCurrentStep <= 0) return;
  if (graphIsPlaying) {
    graphIsPlaying = false;
    clearTimeout(graphAnimTimer);
    if (pauseLabel) pauseLabel.textContent = 'Resume';
  }
  graphCurrentStep--;
  applyStep(graphCurrentStep);
}

function graphNextStep() {
  if (graphCurrentStep >= graphSteps.length - 1) return;
  if (graphIsPlaying) {
    graphIsPlaying = false;
    clearTimeout(graphAnimTimer);
    if (pauseLabel) pauseLabel.textContent = 'Resume';
  }
  graphCurrentStep++;
  applyStep(graphCurrentStep);
}

/* ── Speed change ── */
const SPEED_MAP = { 1: 2000, 2: 1400, 3: 900, 4: 450, 5: 150 };
const SPEED_LABELS = { 1:'Very Slow', 2:'Slow', 3:'Medium', 4:'Fast', 5:'Very Fast' };

function onSpeedChange(val) {
  graphSpeedMs = SPEED_MAP[val] || 900;
  if (speedLabel) speedLabel.textContent = SPEED_LABELS[val] || 'Medium';
}

/* ── Algorithm selector change ── */
const ALGO_INFO = {
  bfs: {
    title: '🌊 BFS — How it Works',
    items: ['Start at source, add to queue','Visit each neighbour level by level','Mark visited to avoid revisiting','Guarantees shortest hop-count path'],
    ds: 'Queue',
  },
  dfs: {
    title: '🌀 DFS — How it Works',
    items: ['Push source onto stack','Pop top, mark visited, push unvisited neighbours','Explores deepest path before backtracking','Great for cycle detection and mazes'],
    ds: 'Stack',
  },
  dijkstra: {
    title: '🏆 Dijkstra — How it Works',
    items: ['Set source distance = 0, all others = ∞','Pick unvisited node with smallest distance','Relax all its edges (update distances)','Repeat until all nodes settled'],
    ds: 'Priority Queue',
  },
};

function onAlgoChange() {
  const algo = graphAlgoSelect ? graphAlgoSelect.value : 'bfs';
  resetGraphAnimation();
  const info = ALGO_INFO[algo];
  if (!info) return;
  if (graphAlgoInfoTitle) graphAlgoInfoTitle.textContent = info.title;
  if (graphAlgoInfoList)  graphAlgoInfoList.innerHTML = info.items.map(i => `<li>${i}</li>`).join('');
  if (graphDsLabel) graphDsLabel.textContent = info.ds;
  if (stepAlgoTag) stepAlgoTag.textContent = algo.toUpperCase();

  if (algo === 'dijkstra') {
    if (dijkstraSection) dijkstraSection.classList.remove('hidden');
  } else {
    if (dijkstraSection) dijkstraSection.classList.add('hidden');
  }
}

/* ── Graph message ── */
function showGraphMessage(text, type) {
  if (!graphMsgBox) return;
  clearTimeout(graphMsgTimer);
  graphMsgBox.textContent = text;
  graphMsgBox.className = `message-box msg-${type}`;
  graphMsgTimer = setTimeout(() => {
    graphMsgBox.textContent = '';
    graphMsgBox.className = 'message-box';
  }, 3500);
}

/* ── Drag & Drop ── */
function initGraphDrag() {
  if (!graphCanvas) return;
  const NODE_R_HIT = 30; // hit-test radius

  graphCanvas.addEventListener('mousedown', e => {
    canvasRect = graphCanvas.getBoundingClientRect();
    const mx = (e.clientX - canvasRect.left) * (graphCanvas.width  / canvasRect.width);
    const my = (e.clientY - canvasRect.top)  * (graphCanvas.height / canvasRect.height);
    const W  = graphCanvas.width;
    const H  = graphCanvas.height;

    for (const node of graphNodes) {
      const nx = node.x * W;
      const ny = node.y * H;
      const dx = mx - nx, dy = my - ny;
      if (Math.sqrt(dx*dx + dy*dy) < NODE_R_HIT) {
        dragNode = node;
        dragOffX = dx;
        dragOffY = dy;
        graphCanvas.style.cursor = 'grabbing';
        break;
      }
    }
  });

  graphCanvas.addEventListener('mousemove', e => {
    if (!dragNode) return;
    canvasRect = graphCanvas.getBoundingClientRect();
    const mx = (e.clientX - canvasRect.left) * (graphCanvas.width  / canvasRect.width);
    const my = (e.clientY - canvasRect.top)  * (graphCanvas.height / canvasRect.height);
    const W  = graphCanvas.width;
    const H  = graphCanvas.height;
    dragNode.x = Math.max(0.05, Math.min(0.95, (mx - dragOffX) / W));
    dragNode.y = Math.max(0.05, Math.min(0.95, (my - dragOffY) / H));
    renderGraph();
  });

  const endDrag = () => {
    dragNode = null;
    graphCanvas.style.cursor = 'grab';
  };
  graphCanvas.addEventListener('mouseup', endDrag);
  graphCanvas.addEventListener('mouseleave', endDrag);

  // Touch support
  graphCanvas.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.touches[0];
    const synth = new MouseEvent('mousedown', { clientX: t.clientX, clientY: t.clientY });
    graphCanvas.dispatchEvent(synth);
  }, { passive: false });

  graphCanvas.addEventListener('touchmove', e => {
    e.preventDefault();
    const t = e.touches[0];
    const synth = new MouseEvent('mousemove', { clientX: t.clientX, clientY: t.clientY });
    graphCanvas.dispatchEvent(synth);
  }, { passive: false });

  graphCanvas.addEventListener('touchend', e => {
    e.preventDefault();
    graphCanvas.dispatchEvent(new MouseEvent('mouseup'));
  }, { passive: false });
}

/* ── Graph Navigation ── */
const graphVisualizer = document.getElementById('graph-visualizer');

/* ── Graph Quiz ── */
const GRAPH_QUIZ_QUESTIONS = [
  {
    q: 'What data structure does BFS use internally to track nodes to visit?',
    options: ['Stack', 'Queue', 'Priority Queue', 'Array'],
    correct: 1,
    explanation: 'BFS uses a Queue (FIFO) to explore nodes level by level, ensuring each level is fully explored before moving deeper.'
  },
  {
    q: 'Which algorithm guarantees the shortest path in a weighted graph with non-negative weights?',
    options: ['BFS', 'DFS', "Dijkstra's Algorithm", 'Binary Search'],
    correct: 2,
    explanation: "Dijkstra's Algorithm greedily selects the closest unvisited node, guaranteeing the shortest path in graphs with non-negative edge weights."
  },
  {
    q: 'What is the time complexity of DFS on a graph with V vertices and E edges?',
    options: ['O(V²)', 'O(V + E)', 'O(E log V)', 'O(V log V)'],
    correct: 1,
    explanation: 'DFS visits each vertex and edge once, giving O(V + E) time complexity — the same as BFS.'
  },
  {
    q: 'In an undirected graph, if node A is connected to node B, what is also true?',
    options: ['A points to B only', 'B points to A only', 'Both A and B point to each other', 'They are not connected'],
    correct: 2,
    explanation: 'In an undirected graph, edges have no direction. If A-B exists, you can travel from A to B AND from B to A — both directions are valid.'
  },
  {
    q: 'Which real-world application best demonstrates Dijkstra\'s Algorithm?',
    options: ['Checking if a social network is connected', 'Finding the shortest driving route on a map', 'Sorting a list of names alphabetically', 'Detecting a cycle in package dependencies'],
    correct: 1,
    explanation: "GPS navigation uses Dijkstra's (or A*) to find the shortest weighted path between locations. Roads are edges with weights representing distance or travel time."
  },
];

function openGraphQuiz() {
  openQuiz(GRAPH_QUIZ_QUESTIONS, 'Graph Knowledge Quiz', 'Graph');
}

/* ── Init Graph ── */
function initGraph() {
  if (!graphCanvas || !graphCtx) return;
  resizeCanvas();
  buildDefaultGraph();
  renderGraph();
  initGraphDrag();

  window.addEventListener('resize', () => {
    resizeCanvas();
    renderGraph();
  });
}
