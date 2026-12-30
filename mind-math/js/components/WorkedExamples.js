// Interactive Concept Teaching (Topper's Mind-Flow) — Progressive "Reveal Next Mental Step"

import { WORKED_EXAMPLES } from '../curriculum.js';
import { escapeHtml } from './NotesView.js';

export function renderWorkedExamples(container, { module, completedIndices = [], onCompleteExample, onNextStage }) {
  const examples = WORKED_EXAMPLES[module.id] || [];
  let activeIdx = 0;
  let revealed = 0;

  function draw() {
    const ex = examples[activeIdx];
    if (!ex) return;
    const allShown = revealed >= ex.steps.length;
    const isDone = completedIndices.includes(activeIdx);

    container.innerHTML = `
      <div class="space-y-4 fade-in">
        <!-- Example Selector Pills -->
        <div class="flex flex-wrap items-center gap-2">
          ${examples.map((item, i) => {
            const done = completedIndices.includes(i);
            const active = i === activeIdx;
            return `
              <button type="button" data-ex-idx="${i}" class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${active ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 border-slate-900 dark:border-amber-400 shadow-sm' : done ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
                ${done ? '✓ ' : ''}Concept ${i + 1}
              </button>
            `;
          }).join('')}
        </div>

        <!-- Active Concept Walkthrough Card -->
        <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${escapeHtml(ex.title)}</p>
              <div class="mt-2 px-4 py-3 rounded-xl bg-slate-950 text-white font-mono text-base sm:text-xl font-extrabold tracking-tight inline-block">
                ${escapeHtml(ex.equation)}
              </div>
            </div>
            ${isDone ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">✓ Mastered</span>' : ''}
          </div>

          <!-- Mental Flow Steps -->
          <div class="space-y-2.5">
            ${ex.steps.map((step, sIdx) => {
              const visible = sIdx < revealed;
              if (!visible) {
                return `
                  <div class="px-4 py-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2">
                    <span class="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold flex items-center justify-center">${sIdx + 1}</span>
                    <span>Step hidden — try solving mentally before revealing!</span>
                  </div>
                `;
              }
              return `
                <div class="fade-in px-4 py-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 flex items-start gap-3">
                  <span class="w-6 h-6 rounded-lg bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">${sIdx + 1}</span>
                  <p class="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">${escapeHtml(step)}</p>
                </div>
              `;
            }).join('')}
          </div>

          ${allShown ? `
            <div class="fade-in p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Final Mental Answer</p>
                <p class="text-xl font-black font-mono text-emerald-800 dark:text-emerald-200">${escapeHtml(ex.answer)}</p>
              </div>
              ${activeIdx < examples.length - 1
                ? `<button type="button" id="ex-next-card-btn" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition cursor-pointer">Next Concept →</button>`
                : `<button type="button" id="ex-goto-practice-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition cursor-pointer">Start Unlimited Practice →</button>`
              }
            </div>
          ` : ''}

          <!-- Controls -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="ex-reveal-btn" ${allShown ? 'disabled' : ''} class="px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${allShown ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm'}">
                ${allShown ? 'All Steps Revealed' : `Reveal Next Step (${revealed + 1}/${ex.steps.length})`}
              </button>
              <button type="button" id="ex-show-all-btn" class="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">Show All</button>
              <button type="button" id="ex-reset-btn" class="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">Reset</button>
            </div>
            <button type="button" id="ex-skip-stage-btn" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">Jump to Unlimited Practice →</button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-ex-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeIdx = Number(btn.dataset.exIdx);
        revealed = 0;
        draw();
      });
    });

    container.querySelector('#ex-reveal-btn')?.addEventListener('click', () => {
      if (revealed < ex.steps.length) {
        revealed += 1;
        if (revealed >= ex.steps.length) {
          onCompleteExample(activeIdx);
          if (!completedIndices.includes(activeIdx)) completedIndices.push(activeIdx);
        }
        draw();
      }
    });

    container.querySelector('#ex-show-all-btn')?.addEventListener('click', () => {
      revealed = ex.steps.length;
      onCompleteExample(activeIdx);
      if (!completedIndices.includes(activeIdx)) completedIndices.push(activeIdx);
      draw();
    });

    container.querySelector('#ex-reset-btn')?.addEventListener('click', () => {
      revealed = 0;
      draw();
    });

    container.querySelector('#ex-next-card-btn')?.addEventListener('click', () => {
      activeIdx += 1;
      revealed = 0;
      draw();
    });

    container.querySelector('#ex-goto-practice-btn')?.addEventListener('click', onNextStage);
    container.querySelector('#ex-skip-stage-btn')?.addEventListener('click', onNextStage);
  }

  draw();
}
