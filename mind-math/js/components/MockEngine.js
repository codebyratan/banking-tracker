// Stage 4: Mini Mock Engine (Exam Mode) — 10 Qs, 5 close options, live total timer, hidden per-question timer, palette, strike-out (×), keyboard shortcuts (1-5/A-E, Enter)

import { generateQuestionSet } from '../questionGenerators.js';
import { escapeHtml } from './NotesView.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function renderMockEngine(container, { module, difficulty, negativeMarking, customQuestions = null, onToggleNegMarking, onSubmitAudit }) {
  let started = Boolean(customQuestions);
  let questions = customQuestions ? customQuestions.map(q => ({ ...q })) : [];
  let qIdx = 0;
  let answers = {};     // { i: 'A'..'E' }
  let marked = new Set();
  let struck = {};      // { i: Set(['A', ...]) }
  let qTimes = {};      // { i: seconds }
  let totalStartedAt = null;
  let qEnteredAt = null;
  let timerId = null;

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function flushCurrentQuestionTime() {
    if (qEnteredAt !== null && started) {
      const delta = (Date.now() - qEnteredAt) / 1000;
      qTimes[qIdx] = (qTimes[qIdx] || 0) + delta;
      qEnteredAt = Date.now();
    }
  }

  function keyHandler(e) {
    if (!started || !container.isConnected || !container.querySelector('#mock-live-shell')) {
      document.removeEventListener('keydown', keyHandler);
      return;
    }
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    const k = e.key.toUpperCase();
    const numMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E' };
    if (['A', 'B', 'C', 'D', 'E'].includes(k) || numMap[k]) {
      e.preventDefault();
      const chosen = numMap[k] || k;
      answers[qIdx] = chosen;
      if (struck[qIdx]) struck[qIdx].delete(chosen);
      drawLive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (qIdx < questions.length - 1) {
        flushCurrentQuestionTime();
        qIdx += 1;
        drawLive();
      } else {
        finishMock();
      }
    }
  }

  function finishMock() {
    flushCurrentQuestionTime();
    stopTimer();
    document.removeEventListener('keydown', keyHandler);
    const totalSec = Math.max(1, (Date.now() - totalStartedAt) / 1000);

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const details = questions.map((q, i) => {
      const userKey = answers[i] || null;
      const timeSec = Math.round((qTimes[i] || 0) * 10) / 10;
      const status = !userKey ? 'skipped' : (userKey === q.correctKey ? 'correct' : 'wrong');
      if (status === 'correct') correct += 1;
      else if (status === 'wrong') wrong += 1;
      else skipped += 1;
      return { question: q, userKey, status, timeSec };
    });

    const rawScore = negativeMarking ? (correct - wrong * 0.25) : correct;
    const score = Math.round(rawScore * 100) / 100;
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const avgSec = Math.round((totalSec / questions.length) * 10) / 10;

    onSubmitAudit({
      moduleId: module.id,
      moduleName: module.name,
      difficulty,
      negativeMarking,
      total: questions.length,
      correct,
      wrong,
      skipped,
      score,
      accuracy,
      avgSec,
      totalSec: Math.round(totalSec * 10) / 10,
      details
    });
  }

  function startMock() {
    if (!customQuestions) {
      questions = generateQuestionSet(module.id, 10, difficulty);
    }
    started = true;
    qIdx = 0;
    answers = {};
    marked = new Set();
    struck = {};
    qTimes = {};
    totalStartedAt = Date.now();
    qEnteredAt = Date.now();
    document.removeEventListener('keydown', keyHandler);
    document.addEventListener('keydown', keyHandler);
    stopTimer();
    timerId = setInterval(() => {
      const el = container.querySelector('#mock-live-clock');
      if (!el || !started) { stopTimer(); return; }
      el.textContent = formatClock((Date.now() - totalStartedAt) / 1000);
    }, 250);
    drawLive();
  }

  function drawIntro() {
    container.innerHTML = `
      <div class="fade-in rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm max-w-2xl mx-auto text-center space-y-5">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-2xl shadow-md">⚡</div>
        <div>
          <p class="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Exam Mode • ${escapeHtml(difficulty.toUpperCase())}</p>
          <h3 class="text-2xl font-black text-slate-900 dark:text-white mt-1">${escapeHtml(module.name)}</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">10 freshly generated complex questions • 5 close options (A–E) • Hidden per-question speed tracker.</p>
        </div>

        <div class="grid grid-cols-3 gap-3 text-center">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p class="text-[10px] font-bold uppercase text-slate-500">Questions</p>
            <p class="text-lg font-black mt-0.5">10</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p class="text-[10px] font-bold uppercase text-slate-500">Target Speed</p>
            <p class="text-lg font-black text-amber-600 dark:text-amber-400 mt-0.5">≤ ${difficulty === 'long' ? module.targetSecMains + 12 : difficulty === 'mains' ? module.targetSecMains : module.targetSecPrelims}s / Q</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p class="text-[10px] font-bold uppercase text-slate-500">Marking</p>
            <p class="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">${negativeMarking ? '+1 / −0.25' : '+1 / 0'}</p>
          </div>
        </div>

        <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" id="mock-neg-toggle" ${negativeMarking ? 'checked' : ''} class="w-4 h-4 rounded accent-indigo-600" />
          Enable real SBI PO / IBPS PO negative marking (−0.25)
        </label>

        <p class="text-[11px] text-slate-400">Keyboard shortcuts during Mock: <kbd class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">1–5</kbd> or <kbd class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">A–E</kbd> to select • <kbd class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Enter</kbd> for Next</p>

        <button type="button" id="mock-begin-btn" class="px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black shadow-md transition cursor-pointer">
          Start Mini Mock →
        </button>
      </div>
    `;

    container.querySelector('#mock-neg-toggle')?.addEventListener('change', (e) => {
      negativeMarking = e.target.checked;
      onToggleNegMarking(negativeMarking);
      drawIntro();
    });
    container.querySelector('#mock-begin-btn')?.addEventListener('click', startMock);
  }

  function drawLive() {
    const q = questions[qIdx];
    const qStruck = struck[qIdx] || new Set();
    const sel = answers[qIdx] || null;
    const isMarked = marked.has(qIdx);
    const ansCount = Object.keys(answers).length;

    container.innerHTML = `
      <div id="mock-live-shell" class="grid grid-cols-1 lg:grid-cols-4 gap-5 fade-in">
        <!-- Main Question Area -->
        <div class="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-5">
          <!-- Top Exam Strip -->
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">Q${qIdx + 1} of ${questions.length}</span>
              <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${escapeHtml(q.tag)}</span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="text-[11px] font-bold text-slate-400 hidden sm:inline">${negativeMarking ? '+1 / −0.25' : '+1 / 0'}</span>
              <div class="px-3 py-1.5 rounded-xl bg-slate-950 text-amber-300 font-mono text-sm font-black tabular-nums flex items-center gap-1.5">
                <span>⏱</span><span id="mock-live-clock">${formatClock((Date.now() - totalStartedAt) / 1000)}</span>
              </div>
            </div>
          </div>

          <!-- Expression -->
          <div class="py-7 px-4 rounded-2xl bg-slate-950 text-white text-center">
            <p class="text-xl sm:text-3xl font-black font-mono tracking-tight leading-snug">${escapeHtml(q.prompt)}</p>
          </div>

          <!-- 5 Close Options -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            ${q.options.map(opt => {
              const isSel = sel === opt.key;
              const isStruck = qStruck.has(opt.key);
              const cls = isSel
                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 ring-2 ring-indigo-500/30'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-indigo-400 text-slate-900 dark:text-slate-100';
              return `
                <div class="relative">
                  <button type="button" data-mopt="${opt.key}" class="w-full px-3 py-3.5 rounded-xl border-2 font-mono text-sm sm:text-base font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${cls} ${isStruck ? 'option-struck' : ''}">
                    <span class="text-[11px] font-sans font-black px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300">${opt.key}</span>
                    <span>${escapeHtml(opt.label)}</span>
                  </button>
                  <button type="button" data-mstrike="${opt.key}" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full border text-[10px] font-black flex items-center justify-center transition cursor-pointer ${isStruck ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-500 hover:bg-rose-50 hover:text-rose-600'}" title="Eliminate option">×</button>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Action Strip -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="mock-mark-btn" class="px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${isMarked ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-400'}">
                ${isMarked ? '★ Marked' : '☆ Mark for Review'}
              </button>
              <button type="button" id="mock-clear-btn" class="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">Clear</button>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" id="mock-prev-btn" ${qIdx === 0 ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition cursor-pointer ${qIdx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}">← Prev</button>
              ${qIdx < questions.length - 1
                ? `<button type="button" id="mock-next-btn" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer">Next →</button>`
                : `<button type="button" id="mock-submit-btn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer">Submit Mock ✓</button>`
              }
            </div>
          </div>
        </div>

        <!-- Question Palette Sidebar -->
        <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Question Palette</h4>
              <span class="text-xs font-bold text-indigo-600 dark:text-indigo-400">${ansCount}/${questions.length}</span>
            </div>
            <div class="grid grid-cols-5 gap-2">
              ${questions.map((_, i) => {
                const isCur = i === qIdx;
                const isAns = Boolean(answers[i]);
                const isM = marked.has(i);
                let pCls = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent';
                if (isM) pCls = 'bg-violet-600 text-white border-violet-600';
                else if (isAns) pCls = 'bg-emerald-500 text-white border-emerald-500';
                if (isCur) pCls += ' ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-slate-900';
                return `<button type="button" data-mpal="${i}" class="h-9 rounded-lg border text-xs font-black transition cursor-pointer ${pCls}">${i + 1}</button>`;
              }).join('')}
            </div>
            <div class="space-y-1.5 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-emerald-500"></span> Answered (${ansCount})</div>
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-violet-600"></span> Marked for Review (${marked.size})</div>
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700"></span> Unanswered (${questions.length - ansCount})</div>
            </div>
          </div>
          <button type="button" id="mock-submit-side-btn" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm transition cursor-pointer">Submit &amp; View Audit</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-mopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.mopt;
        answers[qIdx] = k;
        if (struck[qIdx]) struck[qIdx].delete(k);
        drawLive();
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const k = btn.dataset.mopt;
        if (!struck[qIdx]) struck[qIdx] = new Set();
        if (struck[qIdx].has(k)) struck[qIdx].delete(k);
        else { struck[qIdx].add(k); if (answers[qIdx] === k) delete answers[qIdx]; }
        drawLive();
      });
    });

    container.querySelectorAll('[data-mstrike]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = btn.dataset.mstrike;
        if (!struck[qIdx]) struck[qIdx] = new Set();
        if (struck[qIdx].has(k)) struck[qIdx].delete(k);
        else { struck[qIdx].add(k); if (answers[qIdx] === k) delete answers[qIdx]; }
        drawLive();
      });
    });

    container.querySelectorAll('[data-mpal]').forEach(btn => {
      btn.addEventListener('click', () => {
        flushCurrentQuestionTime();
        qIdx = Number(btn.dataset.mpal);
        drawLive();
      });
    });

    container.querySelector('#mock-mark-btn')?.addEventListener('click', () => {
      if (marked.has(qIdx)) marked.delete(qIdx); else marked.add(qIdx);
      drawLive();
    });
    container.querySelector('#mock-clear-btn')?.addEventListener('click', () => {
      delete answers[qIdx];
      drawLive();
    });
    container.querySelector('#mock-prev-btn')?.addEventListener('click', () => {
      if (qIdx > 0) { flushCurrentQuestionTime(); qIdx -= 1; drawLive(); }
    });
    container.querySelector('#mock-next-btn')?.addEventListener('click', () => {
      if (qIdx < questions.length - 1) { flushCurrentQuestionTime(); qIdx += 1; drawLive(); }
    });
    container.querySelector('#mock-submit-btn')?.addEventListener('click', finishMock);
    container.querySelector('#mock-submit-side-btn')?.addEventListener('click', finishMock);
  }

  if (customQuestions) startMock();
  else drawIntro();

  return () => {
    stopTimer();
    document.removeEventListener('keydown', keyHandler);
  };
}
