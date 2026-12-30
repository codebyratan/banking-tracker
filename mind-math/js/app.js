// Root controller for Quant Mind-Math Mastery
// Streamlined strictly to: (1) Trick Cards & Concept Teaching + (2) Unlimited Practice (Pre + Mains)

import { MODULES, CHEAT_DRAWER_DATA } from './curriculum.js';
import {
  loadProgress, saveProgress, rememberPrompt, recordPracticeAttempt,
  markNotesRead, markExampleDone, getModuleStats, resetAllProgress
} from './storage.js';
import { renderNotesView, escapeHtml } from './components/NotesView.js';
import { renderWorkedExamples } from './components/WorkedExamples.js';
import { renderGuidedPractice } from './components/GuidedPractice.js';

const STAGES = [
  { id: 'learn', label: '1. Tricks & Concept Teaching' },
  { id: 'practice', label: '2. Unlimited Practice (Pre + Mains)' }
];

const CHEAT_TABS = [
  { id: 'fractions', label: 'F ↔ % & 1/7 Cycle' },
  { id: 'squares', label: 'Squares (11²–50²)' },
  { id: 'cubes', label: 'Cubes (2³–30³)' },
  { id: 'tables', label: 'Tables (11–30)' },
  { id: 'magic', label: 'Magic & Friendly' }
];

let progress = loadProgress();
let activeModuleId = MODULES[0].id;
let activeStage = 'learn';
let activeCheatTab = 'fractions';
let practiceCleanup = null;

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

function cleanupPractice() {
  if (typeof practiceCleanup === 'function') {
    practiceCleanup();
    practiceCleanup = null;
  }
}

function updateDifficultyButtons() {
  const preBtn = document.getElementById('diff-pre-btn');
  const mainsBtn = document.getElementById('diff-mains-btn');
  const d = progress.difficulty;
  if (preBtn) {
    preBtn.className = d === 'pre'
      ? 'px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-emerald-600 text-white shadow-sm transition cursor-pointer'
      : 'px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
  }
  if (mainsBtn) {
    mainsBtn.className = d === 'mains'
      ? 'px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-rose-600 text-white shadow-sm transition cursor-pointer'
      : 'px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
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
          ${stats.practiced > 0 ? `<p class="text-[10px] mt-1.5 ${active ? 'text-slate-300 dark:text-slate-800' : 'text-slate-400'} font-mono">${stats.practiced} Qs • ${stats.accuracy}% acc${stats.avgSec ? ` • ${stats.avgSec.toFixed(1)}s` : ''}</p>` : ''}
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
      cleanupPractice();
      activeModuleId = btn.dataset.modId;
      renderAll();
    });
  });

  // Sidebar overall stats
  const sideStats = document.getElementById('sidebar-stats');
  if (sideStats) {
    const totals = Object.values(progress.modules).reduce((acc, m) => {
      acc.q += m.practiced;
      acc.c += m.correct;
      acc.t += m.totalTimeSec;
      if (m.bestStreak > acc.best) acc.best = m.bestStreak;
      return acc;
    }, { q: 0, c: 0, t: 0, best: 0 });
    const avg = totals.q > 0 ? `${(totals.t / totals.q).toFixed(1)}s` : '—';
    const accPct = totals.q > 0 ? `${Math.round((totals.c / totals.q) * 100)}%` : '—';
    sideStats.innerHTML = `
      <p class="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">Practice Stats</p>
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
        <span>Best streak: ${totals.best}</span>
      </div>
    `;
  }
}

function renderHeaderAndStageTabs() {
  const mod = getActiveModule();
  const stats = getModuleStats(progress, mod.id);

  document.getElementById('active-module-badge').textContent = mod.badge;
  document.getElementById('active-module-title').textContent = mod.name;
  document.getElementById('active-module-subtitle').textContent = mod.subtitle;

  const metaEl = document.getElementById('active-module-meta');
  if (metaEl) {
    metaEl.innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Mastery ${stats.mastery}%</span>
      <span class="px-2.5 py-1 rounded-full uppercase ${progress.difficulty === 'mains' ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}">${progress.difficulty}</span>
    `;
  }

  const stageTabs = document.getElementById('stage-tabs');
  if (stageTabs) {
    stageTabs.innerHTML = STAGES.map(s => {
      const active = s.id === activeStage;
      return `
        <button type="button" data-stage-id="${s.id}" class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">
          ${escapeHtml(s.label)}
        </button>
      `;
    }).join('');

    stageTabs.querySelectorAll('[data-stage-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        cleanupPractice();
        activeStage = btn.dataset.stageId;
        renderAll();
      });
    });
  }
}

function renderStageContent() {
  const mount = document.getElementById('stage-mount');
  const mod = getActiveModule();
  const mData = progress.modules[mod.id];
  if (!mount) return;

  cleanupPractice();

  if (activeStage === 'learn') {
    mount.innerHTML = `
      <div class="space-y-6">
        <section class="space-y-3">
          <div class="flex items-center justify-between gap-2 px-1">
            <h3 class="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black uppercase">Part A</span>
              Visual Trick Cards
            </h3>
            <button type="button" id="learn-jump-practice-top" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">Skip to Practice →</button>
          </div>
          <div id="trick-cards-mount"></div>
        </section>

        <section class="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 class="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2 px-1">
            <span class="px-2 py-0.5 rounded-lg bg-indigo-600 text-white text-[10px] font-black uppercase">Part B</span>
            Interactive Concept Teaching (Step-by-Step)
          </h3>
          <div id="concept-examples-mount"></div>
        </section>
      </div>
    `;

    mount.querySelector('#learn-jump-practice-top')?.addEventListener('click', () => {
      activeStage = 'practice';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    renderNotesView(mount.querySelector('#trick-cards-mount'), {
      module: mod,
      isRead: mData.notesRead,
      hideFooter: true,
      onToggleRead: () => {
        progress = markNotesRead(progress, mod.id, !mData.notesRead);
        renderAll();
      },
      onNextStage: () => {
        activeStage = 'practice';
        renderAll();
      }
    });

    renderWorkedExamples(mount.querySelector('#concept-examples-mount'), {
      module: mod,
      completedIndices: [...mData.examplesCompleted],
      onCompleteExample: (idx) => {
        progress = markExampleDone(progress, mod.id, idx);
        renderNavigation();
      },
      onNextStage: () => {
        progress = markNotesRead(progress, mod.id, true);
        activeStage = 'practice';
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  } else {
    practiceCleanup = renderGuidedPractice(mount, {
      module: mod,
      difficulty: progress.difficulty,
      recentPrompts: progress.recentPrompts,
      onRememberPrompt: (prompt) => {
        progress = rememberPrompt(progress, prompt);
      },
      onRecordAttempt: (isCorrect, elapsedSec) => {
        progress = recordPracticeAttempt(progress, mod.id, isCorrect, elapsedSec);
        renderNavigation();
      },
      onSwitchDifficulty: (newDiff) => {
        progress.difficulty = newDiff;
        saveProgress(progress);
        renderAll();
      },
      onBackToTricks: () => {
        cleanupPractice();
        activeStage = 'learn';
        renderAll();
      }
    });
  }
}

function renderCheatDrawer() {
  const tabsEl = document.getElementById('cheat-tabs');
  const bodyEl = document.getElementById('cheat-drawer-body');
  if (!tabsEl || !bodyEl) return;

  tabsEl.innerHTML = CHEAT_TABS.map(t => {
    const active = t.id === activeCheatTab;
    return `
      <button type="button" data-cheat-tab="${t.id}" class="px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${active ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'}">
        ${escapeHtml(t.label)}
      </button>
    `;
  }).join('');

  tabsEl.querySelectorAll('[data-cheat-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCheatTab = btn.dataset.cheatTab;
      renderCheatDrawer();
    });
  });

  if (activeCheatTab === 'fractions') {
    bodyEl.innerHTML = `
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
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">1/7 Cyclic Loop (1 → 4 → 2 → 8 → 5 → 7)</h4>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          ${CHEAT_DRAWER_DATA.seventhsCycle.map(([f, dec]) => `
            <div class="p-2.5 rounded-xl bg-violet-50/70 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 flex items-center justify-between font-mono">
              <span class="font-black text-violet-700 dark:text-violet-300">${f}</span>
              <span class="font-bold text-slate-800 dark:text-slate-100">${dec}…</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeCheatTab === 'squares') {
    bodyEl.innerHTML = `
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">Squares (11² – 50²)</h4>
        <div class="grid grid-cols-4 sm:grid-cols-5 gap-2">
          ${CHEAT_DRAWER_DATA.squares.map(([n, sq]) => `
            <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono">
              <span class="text-slate-500">${n}² = </span><span class="font-black text-slate-900 dark:text-white">${sq}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeCheatTab === 'cubes') {
    bodyEl.innerHTML = `
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">Cubes (2³ – 30³) — Unit Digit Swap: 2↔8, 3↔7</h4>
        <div class="grid grid-cols-3 sm:grid-cols-5 gap-2">
          ${CHEAT_DRAWER_DATA.cubes.map(([n, cb]) => `
            <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center font-mono">
              <span class="text-slate-500">${n}³ = </span><span class="font-black text-slate-900 dark:text-white">${cb.toLocaleString('en-IN')}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeCheatTab === 'tables') {
    bodyEl.innerHTML = `
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-2">Multiplication Tables (11 – 30, ×2 to ×9)</h4>
        <div class="overflow-x-auto">
          <table class="w-full text-center font-mono border-collapse">
            <thead>
              <tr class="text-[10px] text-slate-400 uppercase border-b border-slate-200 dark:border-slate-700">
                <th class="py-1.5 px-2 text-left">×</th>
                ${[2,3,4,5,6,7,8,9].map(m => `<th class="py-1.5 px-1.5">×${m}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${CHEAT_DRAWER_DATA.tables.map(row => `
                <tr class="border-b border-slate-100 dark:border-slate-800/70">
                  <td class="py-1.5 px-2 text-left font-black text-indigo-600 dark:text-amber-300">${row.table}</td>
                  ${row.vals.map(v => `<td class="py-1.5 px-1.5 text-slate-700 dark:text-slate-200">${v}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    bodyEl.innerHTML = `
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">Magic &amp; Book Shortcut Rules</h4>
        <div class="space-y-2">
          ${CHEAT_DRAWER_DATA.magicRules.map(r => `
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span class="font-extrabold text-slate-900 dark:text-amber-300">${escapeHtml(r.name)}</span>
              <span class="font-mono text-[11px] text-slate-600 dark:text-slate-300">${escapeHtml(r.rule)}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">Friendly Products (0 in the Middle! — Benjamin Ch.3)</h4>
        <div class="flex flex-wrap gap-1.5 font-mono">
          ${CHEAT_DRAWER_DATA.friendlyProducts.map(fp => `
            <span class="px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 text-violet-800 dark:text-violet-200 font-bold text-[11px]">${escapeHtml(fp)}</span>
          `).join('')}
        </div>
      </div>
    `;
  }
}

function renderAll() {
  updateDifficultyButtons();
  renderNavigation();
  renderHeaderAndStageTabs();
  renderStageContent();
}

// Wire global controls
document.getElementById('diff-pre-btn')?.addEventListener('click', () => {
  progress.difficulty = 'pre';
  saveProgress(progress);
  renderAll();
});

document.getElementById('diff-mains-btn')?.addEventListener('click', () => {
  progress.difficulty = 'mains';
  saveProgress(progress);
  renderAll();
});

document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
  applyTheme(progress.theme === 'dark' ? 'light' : 'dark');
});

document.getElementById('reset-progress-btn')?.addEventListener('click', () => {
  if (confirm('Reset all Quant Mind-Math progress & stats?')) {
    progress = resetAllProgress();
    activeStage = 'learn';
    renderAll();
  }
});

const cheatModal = document.getElementById('cheat-drawer-modal');
document.getElementById('cheat-drawer-btn')?.addEventListener('click', () => {
  renderCheatDrawer();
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
