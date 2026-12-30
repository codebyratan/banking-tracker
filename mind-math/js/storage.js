// localStorage persistence for Quant Mind-Math Mastery (zero backend dependency)

const STORAGE_KEY = 'qmm_progress_v1';

export const MODULE_IDS = ['percent', 'approx', 'elimination', 'division', 'bodmas'];

function defaultState() {
  const modules = {};
  for (const id of MODULE_IDS) {
    modules[id] = {
      notesRead: false,
      examplesCompleted: [],
      guidedAttempted: 0,
      guidedCorrect: 0,
      mockCount: 0,
      bestScore: null,
      totalTimeSec: 0,
      totalQuestions: 0,
      totalCorrect: 0
    };
  }
  return {
    theme: 'light',
    difficulty: 'prelims', // 'prelims' | 'mains'
    negativeMarking: true,
    modules,
    mockHistory: [] // latest first, max 40 entries
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    const mergedModules = { ...base.modules };
    for (const id of MODULE_IDS) {
      if (parsed.modules && parsed.modules[id]) {
        mergedModules[id] = { ...base.modules[id], ...parsed.modules[id] };
      }
    }
    return {
      ...base,
      ...parsed,
      modules: mergedModules,
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory.slice(0, 40) : []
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

export function recordGuidedAttempt(progress, moduleId, isCorrect, elapsedSec) {
  const m = progress.modules[moduleId];
  if (!m) return progress;
  m.guidedAttempted += 1;
  if (isCorrect) m.guidedCorrect += 1;
  m.totalTimeSec += Math.max(0, Number(elapsedSec) || 0);
  m.totalQuestions += 1;
  if (isCorrect) m.totalCorrect += 1;
  saveProgress(progress);
  return progress;
}

export function recordMockResult(progress, audit) {
  const m = progress.modules[audit.moduleId];
  if (m) {
    m.mockCount += 1;
    m.totalTimeSec += Math.max(0, Number(audit.totalSec) || 0);
    m.totalQuestions += audit.total;
    m.totalCorrect += audit.correct;
    if (m.bestScore === null || audit.score > m.bestScore) {
      m.bestScore = audit.score;
    }
  }
  progress.mockHistory.unshift({
    id: `mock_${Date.now()}`,
    date: new Date().toISOString(),
    moduleId: audit.moduleId,
    moduleName: audit.moduleName,
    difficulty: audit.difficulty,
    negativeMarking: audit.negativeMarking,
    total: audit.total,
    correct: audit.correct,
    wrong: audit.wrong,
    skipped: audit.skipped,
    score: audit.score,
    maxScore: audit.total,
    accuracy: audit.accuracy,
    avgSec: audit.avgSec,
    totalSec: audit.totalSec
  });
  progress.mockHistory = progress.mockHistory.slice(0, 40);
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
  if (!m) return { avgSec: null, accuracy: null, mastery: 0 };
  const avgSec = m.totalQuestions > 0 ? m.totalTimeSec / m.totalQuestions : null;
  const accuracy = m.totalQuestions > 0 ? Math.round((m.totalCorrect / m.totalQuestions) * 100) : null;
  let mastery = 0;
  if (m.notesRead) mastery += 25;
  if (m.examplesCompleted.length >= 3) mastery += 25;
  else mastery += Math.round((m.examplesCompleted.length / 3) * 25);
  if (m.guidedAttempted >= 5) mastery += 25;
  else mastery += Math.round((m.guidedAttempted / 5) * 25);
  if (m.mockCount >= 1) mastery += 25;
  return { avgSec, accuracy, mastery };
}

export function resetAllProgress() {
  const fresh = defaultState();
  saveProgress(fresh);
  return fresh;
}
