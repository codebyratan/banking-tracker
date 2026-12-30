// Stage 3: Guided Practice (Untimed) — 5 dynamic questions, progressive hints, option elimination (×), Smart-Split feedback

import { generateQuestionSet } from '../questionGenerators.js';
import { escapeHtml, renderVisualBoxesHtml } from './NotesView.js';

export function renderGuidedPractice(container, { module, difficulty, onRecordAttempt, onNextStage }) {
  let questions = generateQuestionSet(module.id, 5, difficulty);
  let qIdx = 0;
  let hintLevel = 0;
  let selectedKey = null;
  let submitted = false;
  let struck = new Set();
  let qStartedAt = Date.now();
  let sessionScore = 0;
  let sessionDone = 0;

  function draw() {
    const q = questions[qIdx];
    const isCorrect = submitted && selectedKey === q.correctKey;
    const allFinished = qIdx === questions.length - 1 && submitted;

    container.innerHTML = `
      <div class="space-y-5 fade-in">
        <!-- Header Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">Untimed • Question ${qIdx + 1} / ${questions.length}</span>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">${escapeHtml(difficulty)}</span>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">${escapeHtml(q.tag)}</span>
          </div>
          <div class="flex items-center gap-3 text-xs font-bold">
            <span class="text-emerald-600 dark:text-emerald-400">Session: ${sessionScore}/${sessionDone}</span>
            <button type="button" id="gp-new-set-btn" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 transition cursor-pointer">↻ New 5 Qs</button>
          </div>
        </div>

        <!-- Question Card -->
        <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm space-y-5">
          <!-- Expression -->
          <div class="p-5 rounded-2xl bg-slate-950 text-white text-center">
            <p class="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-2">Solve Mentally — No Pen/Paper</p>
            <p class="text-xl sm:text-3xl font-black font-mono tracking-tight leading-snug">${escapeHtml(q.prompt)}</p>
          </div>

          <!-- Progressive Hint Box -->
          ${hintLevel > 0 ? `
            <div class="space-y-2">
              ${q.hints.slice(0, hintLevel).map((h, hi) => `
                <div class="fade-in px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <span class="font-black shrink-0">Hint ${hi + 1}:</span>
                  <span>${escapeHtml(h)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Options (A-E) with Strike-out Elimination -->
          <div class="space-y-2.5">
            <p class="text-[11px] font-semibold text-slate-400">Tip: Click the small <b>×</b> button (or right-click an option) to eliminate wrong options first.</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              ${q.options.map(opt => {
                const isSel = selectedKey === opt.key;
                const isStruck = struck.has(opt.key);
                const isAns = opt.key === q.correctKey;

                let cls = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-indigo-400 text-slate-900 dark:text-slate-100';
                if (submitted) {
                  if (isAns) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500/30';
                  else if (isSel && !isAns) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200';
                  else cls = 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400';
                } else if (isSel) {
                  cls = 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 ring-2 ring-indigo-500/30';
                }

                return `
                  <div class="relative group" data-opt-wrap="${opt.key}">
                    <button type="button" data-opt-key="${opt.key}" ${submitted ? 'disabled' : ''} class="w-full px-3.5 py-3.5 rounded-xl border-2 font-mono text-sm sm:text-base font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${cls} ${isStruck && !submitted ? 'option-struck' : ''}">
                      <span class="text-[11px] font-sans font-black px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300">${opt.key}</span>
                      <span>${escapeHtml(opt.label)}</span>
                    </button>
                    ${!submitted ? `
                      <button type="button" data-strike-key="${opt.key}" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full border text-[10px] font-black flex items-center justify-center transition cursor-pointer ${isStruck ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-500 hover:bg-rose-50 hover:text-rose-600'}" title="Eliminate option">×</button>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Controls -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div class="flex flex-wrap items-center gap-2">
              ${!submitted ? `
                <button type="button" id="gp-hint-btn" ${hintLevel >= q.hints.length ? 'disabled' : ''} class="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${hintLevel >= q.hints.length ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed' : 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'}">
                  ${hintLevel >= q.hints.length ? 'All Hints Shown' : `Next Step Hint (${hintLevel}/${q.hints.length})`}
                </button>
                <button type="button" id="gp-submit-btn" ${!selectedKey ? 'disabled' : ''} class="px-5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${!selectedKey ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'}">
                  Check Answer
                </button>
              ` : allFinished ? `
                <button type="button" id="gp-start-mock-btn" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition cursor-pointer">
                  Ready! Start Mini Mock (10 Qs) →
                </button>
              ` : `
                <button type="button" id="gp-next-btn" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition cursor-pointer">
                  Next Question →
                </button>
              `}
            </div>
            <button type="button" id="gp-skip-mock-btn" class="text-xs font-bold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer">Skip to Mini Mock →</button>
          </div>

          <!-- Instant Visual Smart-Split Feedback -->
          ${submitted ? `
            <div class="fade-in rounded-2xl p-4 sm:p-5 border ${isCorrect ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/40' : 'bg-rose-50/80 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/40'} space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-sm sm:text-base font-extrabold ${isCorrect ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}">
                  ${isCorrect ? '✅ Correct! Sharp mental math.' : `❌ Not quite — correct answer is Option ${q.correctKey} (${escapeHtml(q.answerDisplay)})`}
                </p>
              </div>
              ${renderVisualBoxesHtml(q.visualBoxes)}
              <div class="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 pt-1">
                ${q.shortcutSteps.map((s, si) => `<p><span class="font-bold text-indigo-600 dark:text-indigo-400">Step ${si + 1}:</span> ${escapeHtml(s)}</p>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Bind events
    container.querySelector('#gp-new-set-btn')?.addEventListener('click', () => {
      questions = generateQuestionSet(module.id, 5, difficulty);
      qIdx = 0; hintLevel = 0; selectedKey = null; submitted = false; struck = new Set(); qStartedAt = Date.now();
      sessionScore = 0; sessionDone = 0;
      draw();
    });

    container.querySelectorAll('[data-opt-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        const k = btn.dataset.optKey;
        struck.delete(k);
        selectedKey = k;
        draw();
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (submitted) return;
        const k = btn.dataset.optKey;
        if (struck.has(k)) struck.delete(k);
        else { struck.add(k); if (selectedKey === k) selectedKey = null; }
        draw();
      });
    });

    container.querySelectorAll('[data-strike-key]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = btn.dataset.strikeKey;
        if (struck.has(k)) struck.delete(k);
        else { struck.add(k); if (selectedKey === k) selectedKey = null; }
        draw();
      });
    });

    container.querySelector('#gp-hint-btn')?.addEventListener('click', () => {
      if (hintLevel < q.hints.length) { hintLevel += 1; draw(); }
    });

    container.querySelector('#gp-submit-btn')?.addEventListener('click', () => {
      if (!selectedKey || submitted) return;
      submitted = true;
      const elapsedSec = Math.max(1, (Date.now() - qStartedAt) / 1000);
      const ok = selectedKey === q.correctKey;
      sessionDone += 1;
      if (ok) sessionScore += 1;
      onRecordAttempt(ok, elapsedSec);
      draw();
    });

    container.querySelector('#gp-next-btn')?.addEventListener('click', () => {
      qIdx += 1;
      hintLevel = 0; selectedKey = null; submitted = false; struck = new Set(); qStartedAt = Date.now();
      draw();
    });

    container.querySelector('#gp-start-mock-btn')?.addEventListener('click', onNextStage);
    container.querySelector('#gp-skip-mock-btn')?.addEventListener('click', onNextStage);
  }

  draw();
}
