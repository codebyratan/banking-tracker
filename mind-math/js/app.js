// Root controller for Quant Mind-Math Mastery (zero-build ES modules)

import { MODULES, CHEAT_DRAWER_DATA } from './curriculum.js';
import {
  loadProgress, saveProgress, recordGuidedAttempt, recordMockResult,
  markNotesRead, markExampleDone, getModuleStats, resetAllProgress
} from './storage.js';
import { renderNotesView, escapeHtml } from './components/NotesView.js';
import { renderWorkedExamples } from './components/WorkedExamples.js';
import { renderGuidedPractice } from './components/GuidedPractice.js';
import { renderMockEngine } from './components/MockEngine.js';
import { renderAuditReport } from './components/AuditReport.js';

const STAGES = [
  { id: 'notes', label: '1. Visual Notes' },
  { id: 'examples', label: '2. Worked Examples' },
  { id: 'guided', label: '3. Guided Practice' },
  { id: 'mock', label: '4. Mini Mock & Audit' }
];

let progress = loadProgress();
let activeModuleId = MODULES[0].id;
let activeStage = 'notes';
let lastAudit = null;
let mockCleanup = null;

// Hide "Back to Tracker" button when embedded inside an iframe (?embed=1)
if (new URLSearchParams(location.search).get('embed') === '1') {
  const link = document.getElementById('back-to-tracker-link');
  if (link) link.style.display = 'none';
}

function applyTheme(theme) {
  progress.theme = theme;
  saveProgress(progress);
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.classList.toggle('light', theme !== 'dark');
}

function getActiveModule() {
  return MODULES.find(m => m.id === activeModuleId) || MODULES[0];
}

function cleanupMock() {
  if (typeof mockCleanup === 'function') {
    mockCleanup();
    mockCleanup = null;
  }
}

function updateDifficultyButtons() {
  const pBtn = document.getElementById('diff-prelims-btn');
  const mBtn = document.getElementById('diff-mains-btn');
  const lBtn = document.getElementById('diff-long-btn');
  const d = progress.difficulty;
  if (pBtn) {
    pBtn.className = d === 'prelims'
      ? 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-indigo-600 text-white shadow-sm transition cursor-pointer'
      : 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
  }
  if (mBtn) {
    mBtn.className = d === 'mains'
      ? 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-rose-600 text-white shadow-sm transition cursor-pointer'
      : 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
  }
  if (lBtn) {
    lBtn.className = d === 'long'
      ? 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-amber-400 text-slate-950 shadow-sm transition cursor-pointer'
      : 'px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
  }
}

function renderNavigation() {
  const desktopNav = document.getElementById('desktop-module-nav');
  const mobileNav = document.getElementById('mobile-module-nav');

  if (desktopNav) {
    desktopNav.innerHTML = MODULES.map(m => {
      const stats = getModuleStats(progress, m.id);
      const active = m.id === activeModuleId;
      return `
        <button type="button" data-mod-id="${m.id}" class="w-full text-left p-3 rounded-xl border transition cursor-pointer ${active ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 border-slate-900 dark:border-amber-400 shadow-sm' : 'bg-white dark:bg-slate-900 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200'}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-black uppercase tracking-wider ${active ? 'text-amber-300 dark:text-slate-800' : 'text-slate-400'}">${escapeHtml(m.badge)}</span>
            <span class="text-[10px] font-black ${active ? 'text-emerald-300 dark:text-slate-900' : 'text-emerald-600 dark:text-emerald-400'}">${stats.mastery}%</span>
          </div>
          <p class="text-xs sm:text-sm font-extrabold leading-snug mt-0.5">${escapeHtml(m.shortName)}</p>
          <div class="mt-2 h-1.5 w-full rounded-full ${active ? 'bg-white/20 dark:bg-slate-950/20' : 'bg-slate-100 dark:bg-slate-800'} overflow-hidden">
            <div class="h-full rounded-full ${active ? 'bg-emerald-400 dark:bg-slate-950' : 'bg-indigo-500'}" style="width: ${stats.mastery}%"></div>
          </div>
          ${stats.avgSec !== null ? `<p class="text-[10px] mt-1.5 ${active ? 'text-slate-300 dark:text-slate-800' : 'text-slate-400'} font-mono">Avg ${stats.avgSec.toFixed(1)}s/Q • ${stats.accuracy}% acc</p>` : ''}
        </button>
      `;
    }).join('');
  }

  if (mobileNav) {
    mobileNav.innerHTML = MODULES.map(m => {
      const active = m.id === activeModuleId;
      return `
        <button type="button" data-mod-id="${m.id}" class="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${active ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">
          ${escapeHtml(m.shortName)}
        </button>
      `;
    }).join('');
  }

  document.querySelectorAll('[data-mod-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      cleanupMock();
      activeModuleId = btn.dataset.modId;
      lastAudit = null;
      renderAll();
    });
  });

  // Sidebar overall stats
  const sideStats = document.getElementById('sidebar-stats');
  if (sideStats) {
    const totals = Object.values(progress.modules).reduce((acc, m) => {
      acc.q += m.totalQuestions;
      acc.c += m.totalCorrect;
      acc.t += m.totalTimeSec;
      acc.mocks += m.mockCount;
      return acc;
    }, { q: 0, c: 0, t: 0, mocks: 0 });
    const avg = totals.q > 0 ? `${(totals.t / totals.q).toFixed(1)}s` : '—';
    const accPct = totals.q > 0 ? `${Math.round((totals.c / totals.q) * 100)}%` : '—';
    sideStats.innerHTML = `
      <p class="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">Overall Speed Lab</p>
      <div class="grid grid-cols-2 gap-2.5 text-center">
        <div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
          <p class="text-[10px] text-slate-400 uppercase font-bold">Avg / Q</p>
          <p class="text-lg font-black text-sky-400 font-mono mt-0.5">${avg}</p>
        </div>
        <div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
          <p class="text-[10px] text-slate-400 uppercase font-bold">Accuracy</p>
          <p class="text-lg font-black text-emerald-400 mt-0.5">${accPct}</p>
        </div>
      </div>
      <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
        <span>${totals.q} solved</span>
        <span>${totals.mocks} mocks</span>
      </div>
    `;
  }
}

function renderHeaderAndStageTabs() {
  const mod = getActiveModule();
  const stats = getModuleStats(progress, mod.id);
  const mData = progress.modules[mod.id];

  document.getElementById('active-module-badge').textContent = mod.badge;
  document.getElementById('active-module-title').textContent = mod.name;
  document.getElementById('active-module-subtitle').textContent = mod.subtitle;

  const metaEl = document.getElementById('active-module-meta');
  if (metaEl) {
    metaEl.innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Mastery ${stats.mastery}%</span>
      ${mData.bestScore !== null ? `<span class="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300">Best ${mData.bestScore}/10</span>` : ''}
    `;
  }

  const stageTabs = document.getElementById('stage-tabs');
  if (stageTabs) {
    stageTabs.innerHTML = STAGES.map(s => {
      const active = s.id === activeStage;
      return `
        <button type="button" data-stage-id="${s.id}" class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">
          ${escapeHtml(s.label)}
        </button>
      `;
    }).join('');

    stageTabs.querySelectorAll('[data-stage-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        cleanupMock();
        activeStage = btn.dataset.stageId;
        lastAudit = null;
        renderAll();
      });
    });
  }

  // Hide Cheat Drawer during live Mock Exam mode (keep exam-authentic!)
  const cheatBtn = document.getElementById('cheat-drawer-btn');
  if (cheatBtn) {
    cheatBtn.classList.toggle('hidden', activeStage === 'mock' && !lastAudit);
  }
}

function renderStageContent() {
  const mount = document.getElementById('stage-mount');
  const mod = getActiveModule();
  const mData = progress.modules[mod.id];
  if (!mount) return;

  cleanupMock();

  if (activeStage === 'notes') {
    renderNotesView(mount, {
      module: mod,
      isRead: mData.notesRead,
      onToggleRead: () => {
        progress = markNotesRead(progress, mod.id, !mData.notesRead);
        renderAll();
      },
      onNextStage: () => {
        progress = markNotesRead(progress, mod.id, true);
        activeStage = 'examples';
        renderAll();
      }
    });
  } else if (activeStage === 'examples') {
    renderWorkedExamples(mount, {
      module: mod,
      completedIndices: [...mData.examplesCompleted],
      onCompleteExample: (idx) => {
        progress = markExampleDone(progress, mod.id, idx);
        renderNavigation();
      },
      onNextStage: () => {
        activeStage = 'guided';
        renderAll();
      }
    });
  } else if (activeStage === 'guided') {
    renderGuidedPractice(mount, {
      module: mod,
      difficulty: progress.difficulty,
      onRecordAttempt: (isCorrect, elapsedSec) => {
        progress = recordGuidedAttempt(progress, mod.id, isCorrect, elapsedSec);
        renderNavigation();
      },
      onNextStage: () => {
        activeStage = 'mock';
        lastAudit = null;
        renderAll();
      }
    });
  } else if (activeStage === 'mock') {
    if (lastAudit) {
      renderAuditReport(mount, {
        audit: lastAudit,
        history: progress.mockHistory,
        onRetake: () => {
          lastAudit = null;
          renderAll();
        },
        onRetryWeak: (weakQuestions) => {
          lastAudit = null;
          const cheatBtn = document.getElementById('cheat-drawer-btn');
          if (cheatBtn) cheatBtn.classList.add('hidden');
          mockCleanup = renderMockEngine(mount, {
            module: mod,
            difficulty: progress.difficulty,
            negativeMarking: progress.negativeMarking,
            customQuestions: weakQuestions,
            onToggleNegMarking: (val) => { progress.negativeMarking = val; saveProgress(progress); },
            onSubmitAudit: (audit) => {
              progress = recordMockResult(progress, audit);
              lastAudit = audit;
              renderAll();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          });
        }
      });
    } else {
      mockCleanup = renderMockEngine(mount, {
        module: mod,
        difficulty: progress.difficulty,
        negativeMarking: progress.negativeMarking,
        onToggleNegMarking: (val) => { progress.negativeMarking = val; saveProgress(progress); },
        onSubmitAudit: (audit) => {
          progress = recordMockResult(progress, audit);
          lastAudit = audit;
          renderAll();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }
}

function renderCheatDrawerBody() {
  const body = document.getElementById('cheat-drawer-body');
  if (!body) return;
  body.innerHTML = `
    <div>
      <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">Fractions ↔ Percentages</h4>
      <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
        ${CHEAT_DRAWER_DATA.fractions.map(([f, p]) => `
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono">
            <div class="font-bold text-slate-600 dark:text-slate-300">${f}</div>
            <div class="font-black text-indigo-600 dark:text-amber-300">${p}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div>
      <h4 class="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">Squares (11² – 35²)</h4>
      <div class="grid grid-cols-4 sm:grid-cols-6 gap-2">
        ${CHEAT_DRAWER_DATA.squares.map(([n, sq]) => `
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono">
            <span class="text-slate-500">${n}² = </span><span class="font-black text-slate-900 dark:text-white">${sq}</span>
          </div>
        `).join('')}
      </div>
    </div>
    <div>
      <h4 class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">Cubes (2³ – 15³)</h4>
      <div class="grid grid-cols-3 sm:grid-cols-5 gap-2">
        ${CHEAT_DRAWER_DATA.cubes.map(([n, cb]) => `
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono">
            <span class="text-slate-500">${n}³ = </span><span class="font-black text-slate-900 dark:text-white">${cb}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderAll() {
  updateDifficultyButtons();
  renderNavigation();
  renderHeaderAndStageTabs();
  renderStageContent();
}

// Wire global controls
document.getElementById('diff-prelims-btn')?.addEventListener('click', () => {
  progress.difficulty = 'prelims';
  saveProgress(progress);
  lastAudit = null;
  renderAll();
});

document.getElementById('diff-mains-btn')?.addEventListener('click', () => {
  progress.difficulty = 'mains';
  saveProgress(progress);
  lastAudit = null;
  renderAll();
});

document.getElementById('diff-long-btn')?.addEventListener('click', () => {
  progress.difficulty = 'long';
  saveProgress(progress);
  lastAudit = null;
  renderAll();
});

document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
  applyTheme(progress.theme === 'dark' ? 'light' : 'dark');
});

document.getElementById('reset-progress-btn')?.addEventListener('click', () => {
  if (confirm('Reset all Quant Mind-Math Mastery progress & mock history?')) {
    progress = resetAllProgress();
    lastAudit = null;
    activeStage = 'notes';
    renderAll();
  }
});

const cheatModal = document.getElementById('cheat-drawer-modal');
document.getElementById('cheat-drawer-btn')?.addEventListener('click', () => {
  renderCheatDrawerBody();
  cheatModal?.classList.remove('hidden');
  cheatModal?.classList.add('flex');
});
document.getElementById('cheat-close-btn')?.addEventListener('click', () => {
  cheatModal?.classList.add('hidden');
  cheatModal?.classList.remove('flex');
});
cheatModal?.addEventListener('click', (e) => {
  if (e.target === cheatModal) {
    cheatModal.classList.add('hidden');
    cheatModal.classList.remove('flex');
  }
});

// Boot
applyTheme(progress.theme || 'light');
renderAll();
