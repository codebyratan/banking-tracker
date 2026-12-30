// Stage 1: Visual Trick Cards (Teacher Mode) — Color-coded breakdown boxes, Mental Trigger, Common Trap, When NOT to use

import { NOTES_DATA } from '../curriculum.js';

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function formatRichText(str) {
  return escapeHtml(str).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

const TONE_MAP = {
  indigo: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-800 dark:text-indigo-200',
  amber: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200',
  sky: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-200',
  rose: 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200',
  violet: 'bg-violet-50 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30 text-violet-800 dark:text-violet-200',
  emerald: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500/20'
};

export function renderVisualBoxesHtml(boxes = []) {
  return `
    <div class="flex flex-wrap items-center gap-2 sm:gap-2.5">
      ${boxes.map(b => {
        if (b.op) {
          return `<span class="text-sm sm:text-base font-black text-slate-400 dark:text-slate-500 px-1 select-none">${escapeHtml(b.op)}</span>`;
        }
        const cls = TONE_MAP[b.tone] || TONE_MAP.indigo;
        return `
          <div class="px-3 py-2 rounded-xl border ${cls} min-w-[78px] text-center shadow-sm">
            <div class="text-[10px] font-bold uppercase tracking-wider opacity-75">${escapeHtml(b.label)}</div>
            <div class="text-sm sm:text-base font-extrabold font-mono mt-0.5">${escapeHtml(b.value)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderNotesView(container, { module, isRead, onToggleRead, onNextStage, hideFooter = false }) {
  const data = NOTES_DATA[module.id];
  if (!data) return;

  container.innerHTML = `
    <div class="space-y-4 fade-in">
      <!-- Trigger & Trap Callouts -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl p-4 sm:p-5 bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30">
          <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1.5">
            <span>⚡</span> Mental Trigger — When to Use
          </div>
          <p class="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">${formatRichText(data.trigger)}</p>
        </div>
        <div class="rounded-2xl p-4 sm:p-5 bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30">
          <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 mb-1.5">
            <span>⚠️</span> Common Exam Trap
          </div>
          <p class="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">${formatRichText(data.trap)}</p>
        </div>
      </div>

      <!-- Visual Trick Breakdown Cards -->
      <div class="space-y-3.5">
        ${data.patterns.map((p, idx) => `
          <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-lg bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 text-xs font-black flex items-center justify-center shrink-0">${idx + 1}</span>
                <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">${escapeHtml(p.title)}</h3>
              </div>
              <span class="inline-flex px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-amber-300">${escapeHtml(p.equation)}</span>
            </div>
            ${renderVisualBoxesHtml(p.boxes)}
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700/60">
              <span class="font-bold text-indigo-600 dark:text-indigo-400">Topper Tip:</span> ${escapeHtml(p.tip)}
            </p>
          </div>
        `).join('')}
      </div>

      <!-- When NOT to use Guardrail -->
      <div class="rounded-2xl p-4 bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-start gap-3">
        <span class="text-lg leading-none mt-0.5">🛑</span>
        <div>
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">When NOT to Use This Shortcut</p>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">${formatRichText(data.whenNot)}</p>
        </div>
      </div>

      ${hideFooter ? `
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button type="button" id="notes-mark-read-btn" class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${isRead ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400'}">
            ${isRead ? '✓ Tricks Read' : 'Mark Trick Cards Read'}
          </button>
        </div>
      ` : `
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" id="notes-mark-read-btn" class="px-4 py-2.5 rounded-xl text-sm font-bold border transition cursor-pointer ${isRead ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400'}">
            ${isRead ? '✓ Tricks Read' : 'Mark Trick Cards Read'}
          </button>
          <button type="button" id="notes-next-stage-btn" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition cursor-pointer">
            Start Unlimited Practice →
          </button>
        </div>
      `}
    </div>
  `;

  container.querySelector('#notes-mark-read-btn')?.addEventListener('click', onToggleRead);
  container.querySelector('#notes-next-stage-btn')?.addEventListener('click', onNextStage);
}
