// Post-Mock Audit Report — Score, Accuracy %, Avg Time/Q, Speed badges, Wrong/Slow highlights, Retry Weakest, Smart-Split Shortcuts

import { escapeHtml, renderVisualBoxesHtml } from './NotesView.js';

function speedBadge(timeSec) {
  if (timeSec <= 12) return { label: 'Topper Speed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' };
  if (timeSec <= 25) return { label: 'Exam Safe', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' };
  return { label: 'Slow', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' };
}

export function renderAuditReport(container, { audit, history = [], onRetake, onRetryWeak }) {
  const slowestTime = Math.max(...audit.details.map(d => d.timeSec), 0);
  const weakItems = audit.details.filter(d => d.status !== 'correct' || d.timeSec > 25);

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <!-- Summary Hero -->
      <div class="rounded-2xl bg-slate-950 text-white p-6 shadow-lg space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-widest text-amber-400">Post-Mock Speed Audit • ${escapeHtml(audit.difficulty.toUpperCase())}</p>
            <h3 class="text-xl sm:text-2xl font-black mt-0.5">${escapeHtml(audit.moduleName)}</h3>
          </div>
          <div class="flex flex-wrap gap-2">
            ${weakItems.length > 0 ? `
              <button type="button" id="audit-retry-weak-btn" class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black transition cursor-pointer">
                Retry Wrong &amp; Slow (${weakItems.length})
              </button>
            ` : ''}
            <button type="button" id="audit-retake-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold transition cursor-pointer">
              New 10-Q Mock ↻
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <p class="text-[10px] font-bold uppercase text-slate-400">Score (${audit.negativeMarking ? '+1/−0.25' : '+1/0'})</p>
            <p class="text-2xl font-black text-amber-300 mt-0.5">${audit.score} / ${audit.total}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <p class="text-[10px] font-bold uppercase text-slate-400">Accuracy</p>
            <p class="text-2xl font-black text-emerald-400 mt-0.5">${audit.accuracy}%</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <p class="text-[10px] font-bold uppercase text-slate-400">Avg Time / Q</p>
            <p class="text-2xl font-black text-sky-400 mt-0.5">${audit.avgSec}s</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <p class="text-[10px] font-bold uppercase text-slate-400">Correct / Wrong</p>
            <p class="text-xl font-black mt-1"><span class="text-emerald-400">${audit.correct}</span> / <span class="text-rose-400">${audit.wrong}</span></p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800 col-span-2 lg:col-span-1">
            <p class="text-[10px] font-bold uppercase text-slate-400">Skipped</p>
            <p class="text-2xl font-black text-slate-300 mt-0.5">${audit.skipped}</p>
          </div>
        </div>
      </div>

      <!-- Per-Question Smart-Split Shortcut Cards -->
      <div class="space-y-3">
        <h4 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Question-by-Question Smart-Split Review</h4>
        ${audit.details.map((d, i) => {
          const isSlowest = d.timeSec === slowestTime && slowestTime > 0;
          const sb = speedBadge(d.timeSec);
          const statusStyle = d.status === 'correct'
            ? 'border-emerald-200 dark:border-emerald-500/30 bg-white dark:bg-slate-900'
            : d.status === 'wrong'
              ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/40 dark:bg-rose-950/20'
              : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60';
          return `
            <div class="rounded-2xl border ${statusStyle} p-4 sm:p-5 shadow-sm space-y-3">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-black px-2 py-0.5 rounded-md bg-slate-900 text-white dark:bg-slate-700">Q${i + 1}</span>
                    <span class="text-xs font-bold px-2 py-0.5 rounded-full ${d.status === 'correct' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : d.status === 'wrong' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}">${d.status.toUpperCase()}</span>
                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${sb.cls}">⏱ ${d.timeSec}s • ${sb.label}</span>
                    ${isSlowest ? '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">Slowest</span>' : ''}
                  </div>
                  <p class="mt-2 font-mono text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">${escapeHtml(d.question.prompt)}</p>
                </div>
                <div class="text-right text-xs font-semibold">
                  <p class="text-slate-500">Your Pick: <span class="font-bold text-slate-900 dark:text-white">${d.userKey || '—'}</span></p>
                  <p class="text-emerald-600 dark:text-emerald-400">Answer: <span class="font-bold">${d.question.correctKey} (${escapeHtml(d.question.answerDisplay)})</span></p>
                </div>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 space-y-2.5">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">⚡ Fastest 5–10s Smart-Split Shortcut</p>
                ${renderVisualBoxesHtml(d.question.visualBoxes)}
                <div class="text-xs text-slate-700 dark:text-slate-200 space-y-0.5">
                  ${d.question.shortcutSteps.map((s, si) => `<p><span class="font-bold">${si + 1}.</span> ${escapeHtml(s)}</p>`).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Recent Mock History -->
      ${history.length > 0 ? `
        <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div class="p-4 border-b border-slate-200 dark:border-slate-800">
            <h4 class="text-sm font-extrabold">Recent Mock History</h4>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs sm:text-sm border-collapse">
              <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-bold text-slate-500">
                <tr>
                  <th class="px-4 py-2.5">Module</th>
                  <th class="px-4 py-2.5">Level</th>
                  <th class="px-4 py-2.5 text-right">Score</th>
                  <th class="px-4 py-2.5 text-right">Accuracy</th>
                  <th class="px-4 py-2.5 text-right">Avg / Q</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                ${history.slice(0, 8).map(h => `
                  <tr>
                    <td class="px-4 py-2.5 font-semibold">${escapeHtml(h.moduleName)}</td>
                    <td class="px-4 py-2.5 uppercase text-[11px] font-bold text-slate-500">${escapeHtml(h.difficulty)}</td>
                    <td class="px-4 py-2.5 text-right font-extrabold">${h.score}/${h.maxScore}</td>
                    <td class="px-4 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">${h.accuracy}%</td>
                    <td class="px-4 py-2.5 text-right font-mono">${h.avgSec}s</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  container.querySelector('#audit-retake-btn')?.addEventListener('click', onRetake);
  container.querySelector('#audit-retry-weak-btn')?.addEventListener('click', () => {
    onRetryWeak(weakItems.map(w => w.question));
  });
}
