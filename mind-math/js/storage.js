// localStorage persistence for Quant Mind-Math Mastery (zero backend dependency)
// Simplified schema: Trick Cards + Concept Teaching + Unlimited Practice (Pre | Mains) + Anti-Repeat Buffer

const STORAGE_KEY = 'qmm_progress_v1';
const MAX_RECENT_PROMPTS = 150;

export const MODULE_IDS = ['percent', 'approx', 'elimination', 'division', 'bodmas', 'secrets'];

function defaultState() {
  const modules = {};
  for (const id of MODULE_IDS) {
    modules[id] = {
      notesRead: false,
      examplesCompleted: [],
      practiced: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      totalTimeSec: 0
    };
  }
  return {
    theme: 'light',
    difficulty: 'pre', // 'pre' | 'mains'
    modules,
    recentPrompts: [] // ring buffer (max 150) for zero consecutive repeats
  };
}

function normalizeDiff(d) {
  if (d === 'mains' || d === 'long') return 'mains';
  return 'pre';
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    const mergedModules = { ...base.modules };
    for (const id of MODULE_IDS) {
      const old = parsed.modules?.[id];
      if (old) {
        mergedModules[id] = {
          notesRead: Boolean(old.notesRead),
          examplesCompleted: Array.isArray(old.examplesCompleted) ? old.examplesCompleted : [],
          practiced: Number(old.practiced ?? old.guidedAttempted ?? old.totalQuestions ?? 0),
          correct: Number(old.correct ?? old.guidedCorrect ?? old.totalCorrect ?? 0),
          streak: Number(old.streak ?? 0),
          bestStreak: Number(old.bestStreak ?? 0),
          totalTimeSec: Number(old.totalTimeSec ?? 0)
        };
      }
    }
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      difficulty: normalizeDiff(parsed.difficulty),
      modules: mergedModules,
      recentPrompts: Array.isArray(parsed.recentPrompts)
        ? parsed.recentPrompts.slice(-MAX_RECENT_PROMPTS)
        : []
    };
  } catch {
    return defaultState();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.warn('Could not save progress to localStorage:', e);
  }
}

export function rememberPrompt(progress, prompt) {
  if (!prompt) return progress;
  if (!Array.isArray(progress.recentPrompts)) progress.recentPrompts = [];
  if (progress.recentPrompts[progress.recentPrompts.length - 1] !== prompt) {
    progress.recentPrompts.push(prompt);
    if (progress.recentPrompts.length > MAX_RECENT_PROMPTS) {
      progress.recentPrompts = progress.recentPrompts.slice(-MAX_RECENT_PROMPTS);
    }
    saveProgress(progress);
  }
  return progress;
}

export function recordPracticeAttempt(progress, moduleId, isCorrect, elapsedSec) {
  const m = progress.modules[moduleId];
  if (!m) return progress;
  m.practiced += 1;
  m.totalTimeSec += Math.max(0, Number(elapsedSec) || 0);
  if (isCorrect) {
    m.correct += 1;
    m.streak += 1;
    if (m.streak > m.bestStreak) m.bestStreak = m.streak;
  } else {
    m.streak = 0;
  }
  saveProgress(progress);
  return progress;
}

export function markNotesRead(progress, moduleId, read = true) {
  if (progress.modules[moduleId]) {
    progress.modules[moduleId].notesRead = read;
    saveProgress(progress);
  }
  return progress;
}

export function markExampleDone(progress, moduleId, exampleIdx) {
  const m = progress.modules[moduleId];
  if (m && !m.examplesCompleted.includes(exampleIdx)) {
    m.examplesCompleted.push(exampleIdx);
    saveProgress(progress);
  }
  return progress;
}

export function getModuleStats(progress, moduleId) {
  const m = progress.modules[moduleId];
  if (!m) return { avgSec: null, accuracy: null, mastery: 0, practiced: 0, streak: 0 };
  const avgSec = m.practiced > 0 ? m.totalTimeSec / m.practiced : null;
  const accuracy = m.practiced > 0 ? Math.round((m.correct / m.practiced) * 100) : null;
  let mastery = 0;
  if (m.notesRead) mastery += 25;
  mastery += Math.min(25, Math.round((m.examplesCompleted.length / 3) * 25));
  mastery += Math.min(50, Math.round((Math.min(m.practiced, 20) / 20) * 50));
  return { avgSec, accuracy, mastery, practiced: m.practiced, streak: m.streak };
}

export function resetAllProgress() {
  const fresh = defaultState();
  saveProgress(fresh);
  return fresh;
}
