/**
 * ai_chat.js — Ask AI Tutor (Google Gemini)
 * Floating chatbot for the Data Structure Visualizer.
 */

/* ============================================================
   ★★★ PASTE YOUR GEMINI API KEY HERE ★★★
   Get a free key at: https://aistudio.google.com/apikey
   Replace the empty string below with your key, e.g.:
   const GEMINI_API_KEY = 'AIzaSy...';
   ============================================================ */
const GEMINI_API_KEY = 'AQ.Ab8RN6JadYm6GGw2x2lPa-NiNYSYd_gc7N5ePDM2ZxcSza9gpQ';
/* ============================================================ */

/** Models to try in order — gemini-2.0-flash was shut down June 2026 */
const GEMINI_MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash'];

const SYSTEM_INSTRUCTION =
  'You are an expert Data Structures Tutor. Explain concepts in simple student-friendly language. ' +
  'Help users understand Stack, Queue, Linked List, Graphs, BFS, DFS, and Dijkstra. ' +
  'Use examples when needed and keep answers concise.';

/** Session chat history sent to Gemini on each request */
const chatHistory = [];

/** DOM refs */
const fab = document.getElementById('ai-chat-fab');
const popup = document.getElementById('ai-chat-popup');
const closeBtn = document.getElementById('ai-chat-close');
const messagesEl = document.getElementById('ai-chat-messages');
const loadingEl = document.getElementById('ai-chat-loading');
const form = document.getElementById('ai-chat-form');
const input = document.getElementById('ai-chat-input');
const sendBtn = document.getElementById('ai-chat-send');

let isOpen = false;
let isLoading = false;
let welcomeShown = false;

/* ── Open / Close ── */

function openChat() {
  isOpen = true;
  popup.classList.remove('hidden');
  requestAnimationFrame(() => popup.classList.add('open'));
  fab.classList.add('hidden');
  fab.setAttribute('aria-expanded', 'true');
  popup.setAttribute('aria-hidden', 'false');

  if (!welcomeShown) {
    appendMessage(
      'assistant',
      'Hi! I\'m your Data Structures tutor. Ask me anything about Stack, Queue, Linked List, Graphs, BFS, DFS, or Dijkstra\'s algorithm.',
      'welcome'
    );
    welcomeShown = true;
  }

  input.focus();
}

function closeChat() {
  isOpen = false;
  popup.classList.remove('open');
  fab.classList.remove('hidden');
  fab.setAttribute('aria-expanded', 'false');
  popup.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (!isOpen) popup.classList.add('hidden');
  }, 280);
}

fab.addEventListener('click', openChat);
closeBtn.addEventListener('click', closeChat);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isOpen) closeChat();
});

/* ── Messages UI ── */

function appendMessage(role, text, extraClass) {
  const bubble = document.createElement('div');
  bubble.className = 'ai-chat-msg ' + role + (extraClass ? ' ' + extraClass : '');
  bubble.textContent = text;
  messagesEl.appendChild(bubble);
  scrollToBottom();
  return bubble;
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setLoading(active) {
  isLoading = active;
  loadingEl.classList.toggle('hidden', !active);
  loadingEl.setAttribute('aria-hidden', active ? 'false' : 'true');
  input.disabled = active;
  sendBtn.disabled = active;
  if (active) scrollToBottom();
}

/* ── Gemini API ── */

function buildGeminiContents() {
  return chatHistory.map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));
}

function geminiUrl(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

function formatApiError(message, status) {
  const lower = message.toLowerCase();
  if (lower.includes('quota') || lower.includes('rate limit') || status === 429) {
    const retryMatch = message.match(/retry in ([\d.]+)s/i);
    const waitHint = retryMatch ? ` Wait about ${Math.ceil(Number(retryMatch[1]))} seconds and try again.` : '';
    return `Rate limit reached.${waitHint} Free tier allows limited requests per minute — please wait a moment before sending another message.`;
  }
  if (lower.includes('gemini-2.0-flash') && lower.includes('limit: 0')) {
    return 'This model is no longer available. Refresh the page — the site now uses gemini-2.5-flash-lite.';
  }
  return message;
}

function parseRetryDelayMs(message) {
  const match = message.match(/retry in ([\d.]+)s/i);
  return match ? Math.ceil(Number(match[1]) * 1000) : 0;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestGemini(model) {
  const response = await fetch(`${geminiUrl(model)}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: buildGeminiContents(),
    }),
  });

  const data = await response.json();
  return { response, data, model };
}

async function callGemini(userText) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error(
      'Gemini API key is missing. Open ai_chat.js and paste your key in the GEMINI_API_KEY constant near the top of the file.'
    );
  }

  chatHistory.push({ role: 'user', content: userText });

  let lastError = null;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const { response, data } = await requestGemini(model);

        if (!response.ok) {
          const apiMsg = data?.error?.message || `Request failed (${response.status})`;
          const retryMs = parseRetryDelayMs(apiMsg);

          if (retryMs > 0 && attempt === 0) {
            await sleep(retryMs);
            continue;
          }

          lastError = new Error(formatApiError(apiMsg, response.status));
          break;
        }

        const reply =
          data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('')?.trim() ||
          null;

        if (!reply) {
          lastError = new Error('No response received from Gemini. Please try again.');
          break;
        }

        chatHistory.push({ role: 'assistant', content: reply });
        return reply;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error('Network error. Check your connection and try again.');
        break;
      }
    }
  }

  chatHistory.pop();
  throw lastError || new Error('Unable to reach Gemini. Please try again.');
}

/* ── Send handler ── */

async function handleSend(e) {
  e.preventDefault();

  const text = input.value.trim();
  if (!text || isLoading) return;

  input.value = '';
  appendMessage('user', text);
  setLoading(true);

  try {
    const reply = await callGemini(text);
    appendMessage('assistant', reply);
  } catch (err) {
    appendMessage('error', err.message || 'Something went wrong. Please try again.');
  } finally {
    setLoading(false);
    input.focus();
  }
}

form.addEventListener('submit', handleSend);
