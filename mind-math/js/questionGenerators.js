// Unlimited Programmatic Question & 5-Option Distractor Engine
// Supports ONLY 'pre' and 'mains' (with backward-compat mapping for 'prelims' -> 'pre', 'long' -> 'mains')
// Strict numeric caps enforced EVERYWHERE:
// - Multiplication: NO 3-digit × 3-digit! ONLY 2×1, 2×2, 3×1, 3×2 (magic ×125 and ×999 strictly use 2-digit base)
// - Addition & Subtraction: max 4-digit operands (<= 9999)
// - Squares / Square Roots: 11² to 50² (121 to 2500)
// - Cubes / Cube Roots: 2³ to 30³ (8 to 27000)
// - Tables: 11 to 30

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[randInt(0, arr.length - 1)];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function digitalSum(n) {
  const rounded = Math.round(n);
  if (rounded === 0) return 0;
  const m = ((rounded % 9) + 9) % 9;
  return m === 0 ? 9 : m;
}

export function mod11(n) {
  const rounded = Math.round(n);
  return ((rounded % 11) + 11) % 11;
}

function normalizeDiff(difficulty) {
  if (difficulty === 'mains' || difficulty === 'long') return 'mains';
  return 'pre';
}

function fmtNum(n) {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toLocaleString('en-IN') : rounded.toFixed(2);
}

function formatMixed(whole, num, den) {
  if (num === 0) return String(whole);
  const g = gcd(num, den);
  const rn = num / g;
  const rd = den / g;
  const sup = (x) => String(x).split('').map(c => ({ '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' }[c] || c)).join('');
  const sub = (x) => String(x).split('').map(c => ({ '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉' }[c] || c)).join('');
  return `${whole}${sup(rn)}/${sub(rd)}`;
}

function makeNumericOptions(correct, offsets, formatter = fmtNum) {
  const used = new Set([formatter(correct)]);
  const list = [{ label: formatter(correct), value: correct, isCorrect: true }];
  for (const off of shuffle(offsets)) {
    if (list.length >= 5) break;
    const cand = Math.round((correct + off) * 100) / 100;
    const lbl = formatter(cand);
    if (cand > 0 && !used.has(lbl)) {
      used.add(lbl);
      list.push({ label: lbl, value: cand, isCorrect: false });
    }
  }
  let step = 1;
  while (list.length < 5) {
    const dir = step % 2 === 0 ? -1 : 1;
    const mag = Math.ceil(step / 2);
    const cand = Math.round((correct + mag * dir) * 100) / 100;
    const lbl = formatter(cand);
    if (cand > 0 && !used.has(lbl)) {
      used.add(lbl);
      list.push({ label: lbl, value: cand, isCorrect: false });
    }
    step += 1;
  }
  const shuffled = shuffle(list);
  const keys = ['A', 'B', 'C', 'D', 'E'];
  return {
    options: shuffled.map((o, i) => ({ key: keys[i], label: o.label, value: o.value })),
    correctKey: keys[shuffled.findIndex(o => o.isCorrect)]
  };
}

const PRIMES = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

// ==================== MODULE 01: SMART PERCENTAGE SPLITTING & FLIPPING ====================
function genPercentQuestion(difficulty) {
  const mode = pick(
    difficulty === 'mains'
      ? ['split', 'flip', 'fraction', 'cyclic7', 'longCombo', 'longCombo']
      : ['split', 'flip', 'fraction', 'cyclic7']
  );

  if (mode === 'split') {
    const p = pick(difficulty === 'mains'
      ? [44, 46, 48, 52, 54, 56, 72, 76, 88, 92, 96, 108, 112, 115]
      : [45, 48, 49, 51, 52, 55, 95, 98, 102, 105]);
    const base = pick(difficulty === 'mains'
      ? [450, 650, 750, 850, 950, 1250, 1450, 1650, 1850]
      : [250, 350, 450, 550, 600, 650, 750, 800, 850, 900]);
    const ans = (p * base) / 100;
    const anchor = p >= 85 ? 100 : 50;
    const diff = p - anchor;
    const sign = diff >= 0 ? '+' : '−';
    const anchorVal = (anchor * base) / 100;
    const adjVal = (Math.abs(diff) * base) / 100;
    const { options, correctKey } = makeNumericOptions(
      ans,
      [-adjVal * 2, adjVal, -adjVal, base * 0.01, -base * 0.01, 10, -10, 20, -20, 5, -5, 15, -15]
    );
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${p}% of ${base} = ?`,
      tag: 'Anchor Split',
      hints: [
        `Spot the nearest clean anchor to ${p}% — use ${anchor}%.`,
        `${anchor}% of ${base} = ${fmtNum(anchorVal)}. Now find ${Math.abs(diff)}% of ${base}.`,
        `1% of ${base} = ${fmtNum(base / 100)}, so ${Math.abs(diff)}% = ${fmtNum(adjVal)}. Combine!`
      ],
      shortcutSteps: [
        `Split ${p}% as ${anchor}% ${sign} ${Math.abs(diff)}%.`,
        `${anchor}% of ${base} = ${fmtNum(anchorVal)}.`,
        `${Math.abs(diff)}% of ${base} = ${fmtNum(adjVal)}.`,
        `Answer: ${fmtNum(anchorVal)} ${sign} ${fmtNum(adjVal)} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${anchor}% of ${base}`, value: fmtNum(anchorVal), tone: 'indigo' },
        { op: sign },
        { label: `${Math.abs(diff)}% of ${base}`, value: fmtNum(adjVal), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'flip') {
    const base = pick(difficulty === 'mains' ? [250, 500, 750, 1250] : [50, 200, 250, 400, 500]);
    const p = pick([16, 24, 28, 32, 36, 44, 48, 56, 64, 68, 72, 76, 84, 88, 92, 96]);
    const ans = (p * base) / 100;
    const mult = base / 100;
    const { options, correctKey } = makeNumericOptions(ans, [-8, 8, -12, 12, -16, 16, -24, 24, -4, 4, -20, 20]);
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${p}% of ${base} = ?`,
      tag: 'Flip Trick',
      hints: [
        `Flip it: X% of Y = Y% of X.`,
        `Rewrite as ${base}% of ${p} = ${mult} × ${p}.`,
        `Break ${mult} into whole + half/quarter and add mentally.`
      ],
      shortcutSteps: [
        `Flip: ${p}% of ${base} = ${base}% of ${p}.`,
        `Equals ${mult} × ${p}.`,
        `Answer = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: 'Flip It', value: `${base}% of ${p}`, tone: 'amber' },
        { op: '→' },
        { label: 'Compute', value: `${mult} × ${p}`, tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'cyclic7') {
    const sevenths = [
      { n: 1, pct: '14.28%', dec: '.142857' },
      { n: 2, pct: '28.57%', dec: '.285714' },
      { n: 3, pct: '42.85%', dec: '.428571' },
      { n: 4, pct: '57.14%', dec: '.571428' },
      { n: 5, pct: '71.42%', dec: '.714285' },
      { n: 6, pct: '85.71%', dec: '.857142' }
    ];
    const s = pick(sevenths);
    const k = randInt(difficulty === 'mains' ? 45 : 22, difficulty === 'mains' ? 140 : 88);
    const base = 7 * k;
    const ans = s.n * k;
    const { options, correctKey } = makeNumericOptions(ans, [k, -k, 7, -7, 14, -14, 10, -10, 5, -5]);
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${s.pct} of ${base} = ?`,
      tag: '1/7 Cycle',
      hints: [
        `Spot the 1/7 cyclic loop (1-4-2-8-5-7): ${s.pct} ≈ ${s.n}/7.`,
        `Divide FIRST: ${base} ÷ 7 = ${k}.`,
        `Now multiply ${k} × ${s.n}.`
      ],
      shortcutSteps: [
        `Recognize ${s.pct} = ${s.n}/7 (${s.dec}...).`,
        `Divide first: ${base} ÷ 7 = ${k}.`,
        `Multiply: ${k} × ${s.n} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: s.pct, value: `${s.n} / 7`, tone: 'violet' },
        { op: '→' },
        { label: `${base} ÷ 7`, value: String(k), tone: 'sky' },
        { op: `× ${s.n}` },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'fraction') {
    const fracs = [
      { pct: '12.5%', num: 1, den: 8 },
      { pct: '37.5%', num: 3, den: 8 },
      { pct: '62.5%', num: 5, den: 8 },
      { pct: '87.5%', num: 7, den: 8 },
      { pct: '16.66%', num: 1, den: 6 },
      { pct: '83.33%', num: 5, den: 6 },
      { pct: '66.66%', num: 2, den: 3 },
      { pct: '112.5%', num: 9, den: 8 },
      { pct: '6.25%', num: 1, den: 16 },
      { pct: '8.33%', num: 1, den: 12 },
      { pct: '9.09%', num: 1, den: 11 },
      { pct: '11.11%', num: 1, den: 9 }
    ];
    const f = pick(fracs);
    const k = randInt(difficulty === 'mains' ? 40 : 20, difficulty === 'mains' ? 120 : 85);
    const base = f.den * k;
    const ans = f.num * k;
    const { options, correctKey } = makeNumericOptions(ans, [k, -k, 10, -10, 20, -20, 15, -15, 5, -5]);
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${f.pct} of ${base} = ?`,
      tag: 'Fraction Swap',
      hints: [
        `Convert ${f.pct} into its fraction!`,
        `${f.pct} = ${f.num}/${f.den}. Divide FIRST.`,
        `${base} ÷ ${f.den} = ${k}. Multiply by ${f.num}.`
      ],
      shortcutSteps: [
        `Recall ${f.pct} = ${f.num}/${f.den}.`,
        `Divide first: ${base} ÷ ${f.den} = ${k}.`,
        `Multiply: ${k} × ${f.num} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: f.pct, value: `${f.num} / ${f.den}`, tone: 'violet' },
        { op: '→' },
        { label: `${base} ÷ ${f.den}`, value: String(k), tone: 'sky' },
        { op: `× ${f.num}` },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  // Mains multi-term SBI PO combo (3 or 4 terms, all strictly capped)
  const p1 = pick([46, 48, 52, 54, 72, 76, 88, 92, 108]);
  const b1 = pick([450, 650, 750, 850, 950, 1250]);
  const v1 = (p1 * b1) / 100;

  const p2 = pick([24, 32, 36, 44, 56, 64, 68, 72, 84, 96]);
  const b2 = pick([250, 500, 750]);
  const v2 = (p2 * b2) / 100;

  const f3 = pick([
    { pct: '37.5%', num: 3, den: 8 },
    { pct: '62.5%', num: 5, den: 8 },
    { pct: '87.5%', num: 7, den: 8 },
    { pct: '28.57%', num: 2, den: 7 },
    { pct: '42.85%', num: 3, den: 7 },
    { pct: '16.66%', num: 1, den: 6 }
  ]);
  const k3 = randInt(35, 110);
  const b3 = f3.den * k3;
  const v3 = f3.num * k3;

  const f4 = pick([
    { pct: '12.5%', num: 1, den: 8 },
    { pct: '14.28%', num: 1, den: 7 },
    { pct: '33.33%', num: 1, den: 3 },
    { pct: '25%', num: 1, den: 4 }
  ]);
  const k4 = randInt(25, 90);
  const b4 = f4.den * k4;
  const v4 = f4.num * k4;

  const ans = v1 + v2 - v3 + v4;
  if (ans <= 50 || ans > 9999) return genPercentQuestion(difficulty);

  const { options, correctKey } = makeNumericOptions(ans, [-12, 12, -24, 24, -18, 18, -36, 36, -8, 8, -30, 30]);
  return {
    moduleId: 'percent',
    difficulty,
    prompt: `${p1}% of ${b1} + ${p2}% of ${b2} − ${f3.pct} of ${b3} + ${f4.pct} of ${b4} = ?`,
    tag: 'Mains Chain',
    hints: [
      `Solve 4 independent chunks! Start by splitting ${p1}% of ${b1}.`,
      `Flip term 2: ${b2}% of ${p2} = ${fmtNum(v2)}. Term 3 = ${f3.num}/${f3.den} × ${b3} = ${v3}.`,
      `Term 4 = ${f4.num}/${f4.den} × ${b4} = ${v4}. Combine left-to-right!`
    ],
    shortcutSteps: [
      `Anchor split: ${p1}% of ${b1} = ${fmtNum(v1)}.`,
      `Flip trick: ${b2}% of ${p2} = ${fmtNum(v2)}.`,
      `Fraction 1: (${f3.num}/${f3.den}) × ${b3} = ${v3}.`,
      `Fraction 2: (${f4.num}/${f4.den}) × ${b4} = ${v4}.`,
      `Combine: ${fmtNum(v1)} + ${fmtNum(v2)} − ${v3} + ${v4} = ${fmtNum(ans)}.`
    ],
    visualBoxes: [
      { label: `${p1}% of ${b1}`, value: fmtNum(v1), tone: 'indigo' },
      { op: '+' },
      { label: `${b2}% of ${p2}`, value: fmtNum(v2), tone: 'amber' },
      { op: '−' },
      { label: `${f3.pct} of ${b3}`, value: String(v3), tone: 'rose' },
      { op: '+' },
      { label: `${f4.pct} of ${b4}`, value: String(v4), tone: 'sky' },
      { op: '=' },
      { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
    ],
    options,
    correctKey,
    answerDisplay: fmtNum(ans)
  };
}

// ==================== MODULE 02: BIG NUMBER APPROXIMATION ====================
function genApproxQuestion(difficulty) {
  const mode = pick(difficulty === 'mains' ? ['chain', 'chain', 'sqrtEst', 'cbrtCombo'] : ['chain', 'sqrtEst', 'cbrtCombo']);

  if (mode === 'sqrtEst') {
    const g = randInt(difficulty === 'mains' ? 28 : 14, 49); // strictly ≤ 50
    const err = pick([-1, 1]) * randInt(Math.max(4, Math.round(g * 0.4)), Math.round(g * 1.4));
    const n = g * g + err;
    if (n < 121 || n > 2500) return genApproxQuestion(difficulty);
    const exact = Math.sqrt(n);
    const est = g + err / (2 * g);
    const { options, correctKey } = makeNumericOptions(
      Math.round(est * 10) / 10,
      [-0.8, 0.8, -1.5, 1.5, -2.2, 2.2, -1.1, 1.1],
      (v) => v.toFixed(1)
    );
    return {
      moduleId: 'approx',
      difficulty,
      prompt: `√(${n}) ≈ ?`,
      tag: 'Error ÷ 2g',
      hints: [
        `Pick the closest perfect square base g near ${n} (try g = ${g}, ${g}² = ${g * g}).`,
        `Error = ${n} − ${g * g} = ${err >= 0 ? '+' : ''}${err}.`,
        `Benjamin rule: √N ≈ g + (Error ÷ 2g) = ${g} + (${err} ÷ ${2 * g}).`
      ],
      shortcutSteps: [
        `Closest base g = ${g} (${g}² = ${g * g}).`,
        `Error = ${n} − ${g * g} = ${err >= 0 ? '+' : ''}${err}.`,
        `Adjustment = ${err} ÷ ${2 * g} ≈ ${(err / (2 * g)).toFixed(2)}.`,
        `Estimate: ${g} ${err >= 0 ? '+' : '−'} ${Math.abs(err / (2 * g)).toFixed(2)} ≈ ${est.toFixed(1)} (exact ${exact.toFixed(2)}).`
      ],
      visualBoxes: [
        { label: `g² = ${g * g}`, value: `g = ${g}`, tone: 'indigo' },
        { op: err >= 0 ? '+' : '−' },
        { label: `${Math.abs(err)} ÷ ${2 * g}`, value: Math.abs(err / (2 * g)).toFixed(2), tone: 'amber' },
        { op: '≈' },
        { label: 'Answer', value: est.toFixed(1), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${est.toFixed(1)}`
    };
  }

  if (mode === 'cbrtCombo') {
    const c = randInt(difficulty === 'mains' ? 14 : 6, 30); // strictly ≤ 30³
    const cRaw = (c * c * c + pick([-2, 3, -4, 2, -1])).toFixed(0);
    const s = randInt(12, 48); // strictly ≤ 50²
    const sRaw = (s * s + pick([-0.3, 0.2, -0.4])).toFixed(1);
    const p = pick([24.9, 49.8, 37.6, 62.4]);
    const pClean = p < 30 ? 25 : p < 40 ? 37.5 : p < 55 ? 50 : 62.5;
    const baseClean = pick([400, 640, 800, 960]);
    const baseRaw = (baseClean + pick([-0.3, 0.2])).toFixed(1);
    const pVal = Math.round((pClean * baseClean) / 100);
    const ans = c + s + pVal;
    const { options, correctKey } = makeNumericOptions(ans, [-12, 12, -24, 24, -18, 18, -30, 30], (v) => String(Math.round(v)));
    return {
      moduleId: 'approx',
      difficulty,
      prompt: `∛(${cRaw}) + √(${sRaw}) + ${p}% of ${baseRaw} ≈ ?`,
      tag: 'Roots + %',
      hints: [
        `For ∛(${cRaw}), drop the last 3 digits and match the unit digit (2↔8, 3↔7).`,
        `∛${c ** 3} = ${c}, and √(${sRaw}) ≈ ${s} (${s}² = ${s * s}).`,
        `Round ${p}% → ${pClean}% of ${baseClean} = ${pVal}. Add all three!`
      ],
      shortcutSteps: [
        `Cube root (≤30³): ∛(${cRaw}) ≈ ${c}.`,
        `Square root (≤50²): √(${sRaw}) ≈ ${s}.`,
        `Percent: ${pClean}% of ${baseClean} = ${pVal}.`,
        `Total: ${c} + ${s} + ${pVal} ≈ ${ans}.`
      ],
      visualBoxes: [
        { label: `∛${c ** 3}`, value: String(c), tone: 'violet' },
        { op: '+' },
        { label: `√${s * s}`, value: String(s), tone: 'sky' },
        { op: '+' },
        { label: `${pClean}% of ${baseClean}`, value: String(pVal), tone: 'indigo' },
        { op: '≈' },
        { label: 'Answer', value: String(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${ans}`
    };
  }

  // Compensatory rounding chain (strictly × ≤ 3×2, sq ≤ 50, cb ≤ 30)
  const pctChoices = difficulty === 'mains'
    ? [{ raw: 47.89, clean: 48 }, { raw: 62.42, clean: 62.5 }, { raw: 37.61, clean: 37.5 }, { raw: 74.91, clean: 75 }]
    : [{ raw: 49.89, clean: 50 }, { raw: 24.92, clean: 25 }, { raw: 19.95, clean: 20 }, { raw: 39.88, clean: 40 }];
  const pc = pick(pctChoices);
  const baseClean = pick([480, 640, 720, 800, 840, 960, 1200]);
  const baseRaw = (baseClean + pick([-0.3, 0.2, -0.4])).toFixed(1);
  const t1 = Math.round((pc.clean * baseClean) / 100);

  const aClean = randInt(difficulty === 'mains' ? 18 : 12, difficulty === 'mains' ? 32 : 24);
  const bClean = randInt(difficulty === 'mains' ? 13 : 9, difficulty === 'mains' ? 23 : 16);
  const aRaw = (aClean + pick([-0.08, 0.09, -0.11, 0.12])).toFixed(2);
  const bRaw = (bClean + pick([-0.1, 0.08, -0.09, 0.11])).toFixed(2);
  const t2 = aClean * bClean;

  const r = randInt(16, 48); // strictly ≤ 50²
  const sqRaw = (r * r + pick([-0.3, 0.3, -0.2])).toFixed(1);
  const opRoot = Math.random() > 0.45 ? '+' : '−';

  let prompt = `${pc.raw}% of ${baseRaw} + ${aRaw} × ${bRaw} ${opRoot} √(${sqRaw}) ≈ ?`;
  let ans = opRoot === '+' ? t1 + t2 + r : t1 + t2 - r;
  const steps = [
    `Round cleanly: ${pc.raw}% of ${baseRaw} → ${pc.clean}% of ${baseClean} = ${t1}.`,
    `Compensate multipliers: ${aRaw} × ${bRaw} → ${aClean} × ${bClean} = ${t2}.`,
    `Nearest square (≤50²): √(${sqRaw}) ≈ ${r}.`
  ];
  const boxes = [
    { label: `${pc.clean}% of ${baseClean}`, value: String(t1), tone: 'indigo' },
    { op: '+' },
    { label: `${aClean}×${bClean}`, value: String(t2), tone: 'sky' },
    { op: opRoot },
    { label: `√${r * r}`, value: String(r), tone: 'violet' }
  ];

  if (difficulty === 'mains') {
    const divD = pick([12, 14, 15, 16, 18, 24, 25]);
    const divQ = randInt(15, 42);
    const divN = (divD * divQ + pick([-1, 2, -2, 1])).toFixed(1);
    const opDiv = Math.random() > 0.5 ? '+' : '−';
    prompt = `${pc.raw}% of ${baseRaw} + ${aRaw} × ${bRaw} ${opRoot} √(${sqRaw}) ${opDiv} ${divN} ÷ ${divD}.02 ≈ ?`;
    ans = opDiv === '+' ? ans + divQ : ans - divQ;
    steps.push(`Division: ${divN} ÷ ${divD}.02 ≈ ${divQ}.`);
    boxes.push({ op: opDiv }, { label: `÷ ${divD}`, value: String(divQ), tone: 'amber' });
  }

  steps.push(`Combine: ≈ ${ans}.`);
  boxes.push({ op: '≈' }, { label: 'Closest', value: String(ans), tone: 'emerald' });

  const gap = difficulty === 'mains' ? 14 : 18;
  const { options, correctKey } = makeNumericOptions(
    ans,
    [gap, -gap, gap * 2, -gap * 2, gap * 3, -gap * 3],
    (v) => String(Math.round(v))
  );

  return {
    moduleId: 'approx',
    difficulty,
    prompt,
    tag: difficulty === 'mains' ? 'Mains Chain' : 'Rounding',
    hints: [
      `Round cleanly: ${pc.raw}% → ${pc.clean}% of ${baseClean} = ${t1}.`,
      `Compensatory rounding on ${aRaw} × ${bRaw} → ${aClean} × ${bClean} = ${t2}.`,
      `Nearest square √(${sqRaw}) ≈ ${r}. Combine terms carefully!`
    ],
    shortcutSteps: steps,
    visualBoxes: boxes,
    options,
    correctKey,
    answerDisplay: `≈ ${ans}`
  };
}

// ==================== MODULE 03: LAST DIGIT, DIGIT SUM & 11-CHECK ====================
// Exact integers ONLY, × max 3×2 (NO 3×3), +/− max 4-digit, squares ≤ 50², cubes ≤ 30³
// Guaranteed UNIQUE correct option under (Last Digit, Digit Sum)
function genEliminationQuestion(difficulty) {
  let expr = '';
  let ans = 0;
  let uStep = '';
  let dsStep = '';
  let modePool = difficulty === 'mains' ? ['add', 'sub', 'sqCombo', 'longChain'] : ['add', 'sub', 'sqCombo'];
  let opMode = pick(modePool);

  if (opMode === 'add') {
    const a = randInt(difficulty === 'mains' ? 210 : 120, difficulty === 'mains' ? 790 : 490);
    const b = randInt(12, difficulty === 'mains' ? 48 : 34); // 3×2 max!
    const c = randInt(difficulty === 'mains' ? 190 : 110, difficulty === 'mains' ? 680 : 450);
    const d = randInt(11, difficulty === 'mains' ? 39 : 29); // 3×2 max!
    ans = a * b + c * d;
    expr = `${a} × ${b} + ${c} × ${d} = ?`;
    const u1 = ((a % 10) * (b % 10)) % 10;
    const u2 = ((c % 10) * (d % 10)) % 10;
    uStep = `(${a % 10}×${b % 10} → end ${u1}) + (${c % 10}×${d % 10} → end ${u2}) → ends in ${(u1 + u2) % 10}`;
    const da = digitalSum(a), db = digitalSum(b), dc = digitalSum(c), dd = digitalSum(d);
    const ds1 = digitalSum(da * db);
    const ds2 = digitalSum(dc * dd);
    dsStep = `${a}(${da})×${b}(${db}) = ${da * db}→${ds1}  +  ${c}(${dc})×${d}(${dd}) = ${dc * dd}→${ds2}  ⇒  Digit Sum = ${digitalSum(ans)}`;
  } else if (opMode === 'sub') {
    const a = randInt(320, difficulty === 'mains' ? 890 : 650);
    const b = randInt(18, difficulty === 'mains' ? 49 : 36); // 3×2 max!
    const c = randInt(110, 290);
    const d = randInt(11, 24); // 3×2 max!
    ans = a * b - c * d;
    if (ans <= 100) return genEliminationQuestion(difficulty);
    expr = `${a} × ${b} − ${c} × ${d} = ?`;
    const u1 = ((a % 10) * (b % 10)) % 10;
    const u2 = ((c % 10) * (d % 10)) % 10;
    uStep = `end ${u1} − end ${u2}${u1 < u2 ? ` (borrow 10: ${u1 + 10}−${u2})` : ''} → ends in ${((u1 - u2) % 10 + 10) % 10}`;
    const da = digitalSum(a), db = digitalSum(b), dc = digitalSum(c), dd = digitalSum(d);
    const ds1 = digitalSum(da * db);
    const ds2 = digitalSum(dc * dd);
    const rawDs = ds1 - ds2;
    dsStep = `${ds1} − ${ds2} = ${rawDs}${rawDs <= 0 ? ' (negative/0 hai to +9 karo)' : ''} ⇒ Digit Sum = ${digitalSum(ans)}`;
  } else if (opMode === 'sqCombo') {
    const a = randInt(21, 50); // STRICTLY ≤ 50!
    const b = randInt(13, 49); // STRICTLY ≤ 50!
    const c = randInt(11, 29);
    const d = randInt(11, 25); // 2×2 max!
    ans = a * a + b * b - c * d;
    if (ans <= 100) return genEliminationQuestion(difficulty);
    expr = `${a}² + ${b}² − ${c} × ${d} = ?`;
    const u1 = ((a % 10) ** 2) % 10;
    const u2 = ((b % 10) ** 2) % 10;
    const u3 = ((c % 10) * (d % 10)) % 10;
    uStep = `${u1} + ${u2} − ${u3} → ends in ${((u1 + u2 - u3) % 10 + 10) % 10}`;
    const da = digitalSum(a), db = digitalSum(b), dc = digitalSum(c), dd = digitalSum(d);
    const ds1 = digitalSum(da ** 2);
    const ds2 = digitalSum(db ** 2);
    const ds3 = digitalSum(dc * dd);
    const rawDs = ds1 + ds2 - ds3;
    dsStep = `${da}²(→${ds1}) + ${db}²(→${ds2}) − (${dc}×${dd}→${ds3}) = ${rawDs}${rawDs <= 0 ? ' (+9 karo)' : ''} ⇒ Digit Sum = ${digitalSum(ans)}`;
  } else {
    // Mains 4-term exact chain: (3×2) + sq(≤50) + cb(≤30) - add4
    const a = randInt(150, 480);
    const b = randInt(14, 46); // 3×2
    const c = randInt(21, 49); // sq ≤ 50
    const d = randInt(12, 24); // cube ≤ 30
    const e = randInt(1100, 4500); // ≤ 4-digit!
    ans = a * b + c * c + d * d * d - e;
    if (ans <= 200) return genEliminationQuestion(difficulty);
    expr = `${a} × ${b} + ${c}² + ${d}³ − ${e} = ?`;
    const u1 = ((a % 10) * (b % 10)) % 10;
    const u2 = ((c % 10) ** 2) % 10;
    const u3 = ((d % 10) ** 3) % 10;
    const u4 = e % 10;
    uStep = `${u1} + ${u2} + ${u3} − ${u4} → ends in ${((u1 + u2 + u3 - u4) % 10 + 10) % 10}`;
    const ds1 = digitalSum(digitalSum(a) * digitalSum(b));
    const ds2 = digitalSum(digitalSum(c) ** 2);
    const ds3 = digitalSum(digitalSum(d) ** 3);
    const ds4 = digitalSum(e);
    const rawDs = ds1 + ds2 + ds3 - ds4;
    dsStep = `${ds1} + ${ds2} + ${ds3} − ${ds4} = ${rawDs}${rawDs <= 0 ? ' (+9 karo)' : ''} ⇒ Digit Sum = ${digitalSum(ans)}`;
  }

  const ansUnit = ((ans % 10) + 10) % 10;
  const ansDS = digitalSum(ans);
  const ansM11 = mod11(ans);

  const distractors = [];
  const usedVals = new Set([ans]);

  // 2 distractors with SAME last digit but DIFFERENT digit sum (forces Digit Sum check!)
  for (const off of shuffle([10, -10, 20, -20, 30, -30, 40, -40, 50, -50, 100, -100, 110, -110])) {
    if (distractors.length >= 2) break;
    const c = ans + off;
    if (c > 0 && !usedVals.has(c) && (c % 10) === ansUnit && digitalSum(c) !== ansDS) {
      usedVals.add(c);
      distractors.push(c);
    }
  }

  // 2 distractors with DIFFERENT last digit
  for (const off of shuffle([2, -2, 3, -3, 4, -4, 6, -6, 12, -12, 14, -14, 18, -18, 22, -22])) {
    if (distractors.length >= 4) break;
    const c = ans + off;
    if (c > 0 && !usedVals.has(c) && (c % 10) !== ansUnit) {
      usedVals.add(c);
      distractors.push(c);
    }
  }

  let fallback = 11;
  while (distractors.length < 4) {
    const c = ans + fallback;
    if (!usedVals.has(c) && !((c % 10) === ansUnit && digitalSum(c) === ansDS)) {
      usedVals.add(c);
      distractors.push(c);
    }
    fallback += 1;
  }

  const rawOptions = shuffle([{ value: ans, isCorrect: true }, ...distractors.map(v => ({ value: v, isCorrect: false }))]);
  const keys = ['A', 'B', 'C', 'D', 'E'];

  return {
    moduleId: 'elimination',
    difficulty,
    prompt: expr,
    tag: opMode === 'longChain' ? 'Mains Option Kill' : 'Last Digit + DS',
    hints: [
      `Poora multiply mat karo! Pehle sirf Last Digit (aakhri digit) check karo.`,
      `Last Digit: ${uStep}. Jo options ${ansUnit} par khatam nahi hote unhe cross (×) kar do.`,
      `Bache hue options me Digit Sum (sab digits jodkar 1 digit) check karo: target = ${ansDS}!`
    ],
    shortcutSteps: [
      `Step 1 (Last Digit): ${uStep}.`,
      `Step 2 (Digit Sum): ${dsStep}.`,
      `Bonus (11-Check backup): 11 se divide karne par remainder ${ansM11} aata hai.`,
      `Sirf ${fmtNum(ans)} dono match karta hai (Last digit ${ansUnit}, Digit Sum ${ansDS})!`
    ],
    visualBoxes: [
      { label: 'Last Digit', value: `End ${ansUnit}`, tone: 'amber' },
      { op: '→' },
      { label: 'Digit Sum', value: String(ansDS), tone: 'violet' },
      { op: '→' },
      { label: '11-Check', value: `Rem ${ansM11}`, tone: 'sky' },
      { op: '→' },
      { label: 'Sahi Option', value: fmtNum(ans), tone: 'emerald' }
    ],
    options: rawOptions.map((o, i) => ({ key: keys[i], label: fmtNum(o.value), value: o.value })),
    correctKey: keys[rawOptions.findIndex(o => o.isCorrect)],
    answerDisplay: `${fmtNum(ans)} (Last digit ${ansUnit}, Digit Sum ${ansDS})`
  };
}

// ==================== MODULE 04: HEAVY DI DIVISION & RATIO TRICKS ====================
function genDivisionQuestion(difficulty) {
  const mode = pick(
    difficulty === 'mains'
      ? ['baseShift', 'pctRatio', 'pctRatio', 'ends5', 'ends25_75', 'overshoot']
      : ['baseShift', 'ends5', 'ends25_75', 'halveEven', 'overshoot']
  );

  if (mode === 'ends5') {
    const d = pick([15, 35, 45, 55, 65, 75, 85]);
    const n = randInt(250, 990);
    const ans = Math.round((n / d) * 100) / 100;
    const { options, correctKey } = makeNumericOptions(ans, [-0.55, 0.55, -1.1, 1.1, -0.35, 0.35], (v) => v.toFixed(2));
    const doubledD = d * 2;
    return {
      moduleId: 'division',
      difficulty,
      prompt: `${n} ÷ ${d} ≈ ?`,
      tag: 'Ends in 5',
      hints: [
        `Divisor ${d} ends in 5! Double BOTH top and bottom (Benjamin Ch.4).`,
        `${n} × 2 = ${n * 2}, and ${d} × 2 = ${doubledD}. Cancel the zero!`,
        `Divide ${((n * 2) / 10).toFixed(1)} ÷ ${doubledD / 10} — way easier!`
      ],
      shortcutSteps: [
        `Double both: ${n} ÷ ${d} = ${n * 2} ÷ ${doubledD}.`,
        `Divide by 10: ${((n * 2) / 10).toFixed(1)} ÷ ${doubledD / 10}.`,
        `Result ≈ ${ans.toFixed(2)}.`
      ],
      visualBoxes: [
        { label: 'Original', value: `${n} ÷ ${d}`, tone: 'indigo' },
        { op: '×2/×2' },
        { label: 'Simplified', value: `${((n * 2) / 10).toFixed(1)} ÷ ${doubledD / 10}`, tone: 'amber' },
        { op: '≈' },
        { label: 'Answer', value: ans.toFixed(2), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${ans.toFixed(2)}`
    };
  }

  if (mode === 'ends25_75') {
    const is25 = Math.random() > 0.45;
    const d = is25 ? 25 : 75;
    const n = randInt(32, is25 ? 280 : 390);
    const ans = Math.round((n / d) * 100) / 100;
    const mult4 = n * 4;
    const { options, correctKey } = makeNumericOptions(ans, [-0.24, 0.24, -0.48, 0.48, -0.16, 0.16], (v) => v.toFixed(2));
    return {
      moduleId: 'division',
      difficulty,
      prompt: `${n} ÷ ${d} ${is25 ? '=' : '≈'} ?`,
      tag: `÷${d} Trick`,
      hints: [
        `Multiply top and bottom by 4 so ${d} turns into ${d * 4}!`,
        `${n} × 4 = ${mult4}.`,
        is25 ? `Now just divide by 100 (shift decimal left 2 places).` : `Now divide ${mult4} by 3, then shift decimal left 2 places!`
      ],
      shortcutSteps: [
        `Multiply both by 4: ${n} ÷ ${d} = ${mult4} ÷ ${d * 4}.`,
        is25 ? `Move decimal left 2 spots: ${ans.toFixed(2)}.` : `Divide by 3 first (${(mult4 / 3).toFixed(2)}), then ÷100 → ${ans.toFixed(2)}.`
      ],
      visualBoxes: [
        { label: '× 4 Top', value: String(mult4), tone: 'violet' },
        { op: '÷' },
        { label: '× 4 Bottom', value: String(d * 4), tone: 'sky' },
        { op: is25 ? '=' : '≈' },
        { label: 'Answer', value: ans.toFixed(2), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `${is25 ? '' : '≈ '}${ans.toFixed(2)}`
    };
  }

  if (mode === 'halveEven') {
    const qBase = randInt(12, 48);
    const denHalf = pick([9, 11, 13, 14, 15, 17, 18, 19]);
    const den = denHalf * 2;
    const rem = pick([1, 2, 3, 4, 5, 7]);
    const num = (denHalf * qBase + rem) * 2;
    const ans = Math.round((num / den) * 100) / 100;
    const { options, correctKey } = makeNumericOptions(ans, [-0.4, 0.4, -0.8, 0.8, -1.2, 1.2], (v) => v.toFixed(2));
    return {
      moduleId: 'division',
      difficulty,
      prompt: `${num} ÷ ${den} ≈ ?`,
      tag: 'Halve Both',
      hints: [
        `Both numbers are EVEN — halve both immediately!`,
        `${num} ÷ ${den} = ${num / 2} ÷ ${denHalf}.`,
        `Divide ${num / 2} by ${denHalf} mentally (${denHalf} × ${qBase} = ${denHalf * qBase}).`
      ],
      shortcutSteps: [
        `Halve both: ${num} ÷ ${den} → ${num / 2} ÷ ${denHalf}.`,
        `Anchor: ${denHalf} × ${qBase} = ${denHalf * qBase}, remainder ${rem}.`,
        `Answer: ${qBase} + ${rem}/${denHalf} ≈ ${ans.toFixed(2)}.`
      ],
      visualBoxes: [
        { label: 'Original', value: `${num} ÷ ${den}`, tone: 'indigo' },
        { op: '÷2/÷2' },
        { label: 'Smaller!', value: `${num / 2} ÷ ${denHalf}`, tone: 'sky' },
        { op: '≈' },
        { label: 'Answer', value: ans.toFixed(2), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${ans.toFixed(2)}`
    };
  }

  if (mode === 'overshoot') {
    const den = randInt(31, 89);
    const qHigh = randInt(5, 12);
    const gap = randInt(2, Math.max(3, Math.round(den * 0.14)));
    const num = den * qHigh - gap;
    const ans = Math.round((num / den) * 100) / 100;
    const { options, correctKey } = makeNumericOptions(ans, [-0.28, 0.28, -0.56, 0.56, -0.18, 0.18], (v) => v.toFixed(2));
    return {
      moduleId: 'division',
      difficulty,
      prompt: `${num} ÷ ${den} ≈ ?`,
      tag: 'Overshoot',
      hints: [
        `${num} is JUST BELOW a clean multiple of ${den}! Try ${den} × ${qHigh}.`,
        `${den} × ${qHigh} = ${den * qHigh} (only ${gap} too high!).`,
        `Subtract ${gap} ÷ ${den} (≈ ${(gap / den).toFixed(2)}) from ${qHigh}.`
      ],
      shortcutSteps: [
        `Overshoot: ${den} × ${qHigh} = ${den * qHigh}.`,
        `Gap above ${num} = ${gap}.`,
        `Subtract: ${qHigh} − (${gap}/${den}) ≈ ${qHigh} − ${(gap / den).toFixed(2)} = ${ans.toFixed(2)}.`
      ],
      visualBoxes: [
        { label: `${den}×${qHigh}`, value: String(den * qHigh), tone: 'violet' },
        { op: '−' },
        { label: `${gap} ÷ ${den}`, value: `≈ ${(gap / den).toFixed(2)}`, tone: 'rose' },
        { op: '≈' },
        { label: 'Answer', value: ans.toFixed(2), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${ans.toFixed(2)}`
    };
  }

  if (mode === 'pctRatio') {
    const den = randInt(1250, 4850);
    const pct = randInt(28, 86);
    const num = Math.round((den * pct) / 100 + randInt(-25, 25));
    const ans = Math.round(((num / den) * 100) * 10) / 10;
    const half = Math.round(den / 2);
    const diff = num - half;
    const tenPct = (den * 0.1).toFixed(0);
    const { options, correctKey } = makeNumericOptions(
      ans,
      [-3.5, 3.5, -1.9, 1.9, -5.2, 5.2, -2.6, 2.6],
      (v) => `${v.toFixed(1)}%`
    );
    return {
      moduleId: 'division',
      difficulty,
      prompt: `(${num} ÷ ${den}) × 100 ≈ ?`,
      tag: 'DI % Ratio',
      hints: [
        `Anchor at 50% of ${den} = ${half}.`,
        `Gap = ${diff >= 0 ? '+' : ''}${diff}. Use 10% ≈ ${tenPct} and 1% ≈ ${(den * 0.01).toFixed(1)}.`,
        `Add/subtract the gap % from 50%.`
      ],
      shortcutSteps: [
        `50% of ${den} = ${half}.`,
        `Difference: ${num} − ${half} = ${diff >= 0 ? '+' : ''}${diff}.`,
        `Ratio shift ≈ ${(ans - 50).toFixed(1)}% → ${ans.toFixed(1)}%.`
      ],
      visualBoxes: [
        { label: `50% of ${den}`, value: String(half), tone: 'indigo' },
        { op: diff >= 0 ? '+' : '−' },
        { label: 'Gap', value: `${Math.abs(diff)} (≈${Math.abs(ans - 50).toFixed(1)}%)`, tone: 'amber' },
        { op: '≈' },
        { label: 'Answer', value: `${ans.toFixed(1)}%`, tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: `≈ ${ans.toFixed(1)}%`
    };
  }

  // Base shift
  const den = randInt(difficulty === 'mains' ? 310 : 41, difficulty === 'mains' ? 890 : 650);
  const qInt = randInt(4, 9);
  const rem = randInt(-Math.round(den * 0.35), Math.round(den * 0.45));
  const num = den * qInt + rem;
  const roundedAns = Math.round((num / den) * 100) / 100;
  const gap = difficulty === 'mains' ? 0.24 : 0.32;
  const { options, correctKey } = makeNumericOptions(roundedAns, [gap, -gap, gap * 2, -gap * 2, gap * 3, -gap * 3], (v) => v.toFixed(2));
  const mult = den * qInt;
  const diff = num - mult;
  return {
    moduleId: 'division',
    difficulty,
    prompt: `${num} ÷ ${den} ≈ ?`,
    tag: 'Base Shift',
    hints: [
      `Find nearest multiple: try ${den} × ${qInt}.`,
      `${den} × ${qInt} = ${mult}. Gap = ${diff >= 0 ? '+' : ''}${diff}.`,
      `10% of ${den} = ${(den * 0.1).toFixed(1)} → shift ≈ ${(diff / den).toFixed(2)}.`
    ],
    shortcutSteps: [
      `Anchor multiple: ${den} × ${qInt} = ${mult}.`,
      `Remainder: ${num} − ${mult} = ${diff >= 0 ? '+' : ''}${diff}.`,
      `Answer: ${qInt} ${diff >= 0 ? '+' : '−'} ${Math.abs(diff / den).toFixed(2)} ≈ ${roundedAns.toFixed(2)}.`
    ],
    visualBoxes: [
      { label: `${den} × ${qInt}`, value: String(mult), tone: 'violet' },
      { op: diff >= 0 ? '+' : '−' },
      { label: `Rem ${Math.abs(diff)} ÷ ${den}`, value: `≈ ${Math.abs(diff / den).toFixed(2)}`, tone: 'sky' },
      { op: '≈' },
      { label: 'Answer', value: roundedAns.toFixed(2), tone: 'emerald' }
    ],
    options,
    correctKey,
    answerDisplay: `≈ ${roundedAns.toFixed(2)}`
  };
}

// ==================== MODULE 05: BODMAS, MIXED FRACTIONS & POWERS ====================
function genBodmasQuestion(difficulty) {
  const mode = pick(difficulty === 'mains' ? ['mixed', 'squares', 'cubesRoots', 'mainsChain'] : ['mixed', 'squares', 'cubesRoots']);

  if (mode === 'mixed') {
    const lcm = pick(difficulty === 'mains' ? [12, 16, 20] : [6, 8, 12]);
    const makeFrac = () => {
      const n = randInt(1, lcm - 1);
      const g = gcd(n, lcm);
      return { num: n / g, den: lcm / g, scaled: n };
    };
    const w1 = randInt(difficulty === 'mains' ? 8 : 4, difficulty === 'mains' ? 19 : 12);
    const w2 = randInt(3, 12);
    const w3 = randInt(2, Math.max(2, w1 + w2 - 4));
    const f1 = makeFrac(), f2 = makeFrac(), f3 = makeFrac();
    const totalScaled = (w1 + w2 - w3) * lcm + (f1.scaled + f2.scaled - f3.scaled);
    if (totalScaled <= lcm) return genBodmasQuestion(difficulty);
    const wSum = w1 + w2 - w3;
    const fScaledSum = f1.scaled + f2.scaled - f3.scaled;
    const toMixedLabel = (scaled) => formatMixed(Math.floor(scaled / lcm), scaled % lcm, lcm);

    const used = new Set([toMixedLabel(totalScaled)]);
    const rawOpts = [{ value: totalScaled, label: toMixedLabel(totalScaled), isCorrect: true }];
    for (const off of shuffle([1, -1, 2, -2, lcm, -lcm, lcm + 1, -lcm + 1, 3, -3])) {
      if (rawOpts.length >= 5) break;
      const cand = totalScaled + off;
      if (cand <= 0) continue;
      const lbl = toMixedLabel(cand);
      if (!used.has(lbl)) {
        used.add(lbl);
        rawOpts.push({ value: cand, label: lbl, isCorrect: false });
      }
    }
    const shuffled = shuffle(rawOpts);
    const keys = ['A', 'B', 'C', 'D', 'E'];
    return {
      moduleId: 'bodmas',
      difficulty,
      prompt: `${formatMixed(w1, f1.num, f1.den)} + ${formatMixed(w2, f2.num, f2.den)} − ${formatMixed(w3, f3.num, f3.den)} = ?`,
      tag: 'Mixed Frac',
      hints: [
        `Split wholes & fractions! Wholes: ${w1} + ${w2} − ${w3} = ${wSum}.`,
        `LCM = ${lcm}. Numerators: ${f1.scaled} + ${f2.scaled} − ${f3.scaled} = ${fScaledSum}.`,
        fScaledSum < 0 ? `Negative fraction! Borrow 1 from ${wSum}.` : `Combine cleanly with ${wSum}.`
      ],
      shortcutSteps: [
        `Wholes: ${w1} + ${w2} − ${w3} = ${wSum}.`,
        `Fractions (/${lcm}): ${fScaledSum}/${lcm}.`,
        fScaledSum < 0 ? `Borrow 1 from ${wSum} → ${toMixedLabel(totalScaled)}.` : `Combine → ${toMixedLabel(totalScaled)}.`
      ],
      visualBoxes: [
        { label: 'Wholes', value: String(wSum), tone: 'indigo' },
        { op: fScaledSum >= 0 ? '+' : '−' },
        { label: `Frac (/${lcm})`, value: `${Math.abs(fScaledSum)}/${lcm}`, tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: toMixedLabel(totalScaled), tone: 'emerald' }
      ],
      options: shuffled.map((o, i) => ({ key: keys[i], label: o.label, value: o.value })),
      correctKey: keys[shuffled.findIndex(o => o.isCorrect)],
      answerDisplay: toMixedLabel(totalScaled)
    };
  }

  if (mode === 'cubesRoots') {
    const c = randInt(difficulty === 'mains' ? 11 : 4, difficulty === 'mains' ? 30 : 20); // STRICTLY ≤ 30³
    const s = randInt(15, 50); // STRICTLY ≤ 50²
    const t = randInt(11, 30); // table 11–30
    const m = randInt(3, 9);
    const ans = c + s * s - t * m;
    if (ans <= 20) return genBodmasQuestion(difficulty);
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -12, 12, -18, 18, -5, 5]);
    return {
      moduleId: 'bodmas',
      difficulty,
      prompt: `∛${c ** 3} + ${s}² − ${t} × ${m} = ?`,
      tag: 'Cubes + Sq',
      hints: [
        `Find ∛${c ** 3} in 2 sec: drop last 3 digits, swap 2↔8 & 3↔7!`,
        `∛${c ** 3} = ${c}. Square ${s}² = ${s * s} (use near-50 if 41–49!).`,
        `Table recall: ${t} × ${m} = ${t * m}. Combine!`
      ],
      shortcutSteps: [
        `Cube root (≤30³): ∛${c ** 3} = ${c}.`,
        `Square (≤50²): ${s}² = ${s * s}.`,
        `Table (11–30): ${t} × ${m} = ${t * m}.`,
        `Combine: ${c} + ${s * s} − ${t * m} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `∛${c ** 3}`, value: String(c), tone: 'violet' },
        { op: '+' },
        { label: `${s}²`, value: String(s * s), tone: 'sky' },
        { op: '−' },
        { label: `${t}×${m}`, value: String(t * m), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'squares') {
    const pairs = [[23, 17], [26, 14], [27, 13], [28, 12], [31, 19], [33, 17], [36, 14], [38, 12], [41, 19], [44, 16], [46, 24], [48, 22]];
    const [a, b] = pick(pairs); // ALL ≤ 50!
    const sqDiff = (a - b) * (a + b);
    const pf = pick([{ pct: '25%', num: 1, den: 4 }, { pct: '37.5%', num: 3, den: 8 }, { pct: '20%', num: 1, den: 5 }]);
    const k = randInt(25, 80);
    const base = pf.den * k;
    const pctVal = pf.num * k;
    const root = randInt(12, 40); // ≤ 50
    const ans = sqDiff + pctVal - root;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -15, 15, -25, 25, -5, 5]);
    return {
      moduleId: 'bodmas',
      difficulty,
      prompt: `${a}² − ${b}² + ${pf.pct} of ${base} − √${root * root} = ?`,
      tag: 'a² − b²',
      hints: [
        `Spot a² − b²! Use (${a} − ${b})(${a} + ${b}) = ${a - b} × ${a + b}.`,
        `${sqDiff} + (${pf.num}/${pf.den} × ${base} = ${pctVal}).`,
        `Subtract √${root * root} = ${root}.`
      ],
      shortcutSteps: [
        `(${a}−${b})(${a}+${b}) = ${a - b} × ${a + b} = ${sqDiff}.`,
        `${pf.pct} of ${base} = ${pctVal}.`,
        `√${root * root} = ${root}.`,
        `Total: ${sqDiff} + ${pctVal} − ${root} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a}²−${b}²`, value: String(sqDiff), tone: 'violet' },
        { op: '+' },
        { label: `${pf.pct} of ${base}`, value: String(pctVal), tone: 'sky' },
        { op: '−' },
        { label: `√${root * root}`, value: String(root), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  // Mains multi-term BODMAS chain (all strictly capped!)
  const a = randInt(32, 49);
  const c = pick([14, 15, 16, 18, 21, 22, 24, 26, 27, 28, 30]); // ≤ 30
  const t1 = randInt(12, 28); // table 11–30
  const m1 = randInt(4, 9);
  const cCube = c ** 3;
  const x3 = randInt(120, 480);
  const y1 = randInt(3, 9); // 3×1!
  const finalAns = a * a + c + x3 * y1 - t1 * m1;
  if (finalAns <= 100 || finalAns > 9999) return genBodmasQuestion(difficulty);
  const { options, correctKey } = makeNumericOptions(finalAns, [-10, 10, -20, 20, -16, 16, -24, 24, -8, 8]);
  return {
    moduleId: 'bodmas',
    difficulty,
    prompt: `${a}² + ∛${cCube} + ${x3} × ${y1} − ${t1} × ${m1} = ?`,
    tag: 'Mains Chain',
    hints: [
      `Square ${a}² (near-50 trick: (25−d)|d²!) = ${a * a}.`,
      `Cube root ∛${cCube} = ${c}. Multiply ${x3} × ${y1} left-to-right = ${x3 * y1}.`,
      `Subtract table ${t1} × ${m1} = ${t1 * m1}.`
    ],
    shortcutSteps: [
      `Square (≤50²): ${a}² = ${a * a}.`,
      `Cube root (≤30³): ∛${cCube} = ${c}.`,
      `Left-to-right (3×1): ${x3} × ${y1} = ${x3 * y1}.`,
      `Table (11–30): ${t1} × ${m1} = ${t1 * m1}.`,
      `Total: ${a * a} + ${c} + ${x3 * y1} − ${t1 * m1} = ${fmtNum(finalAns)}.`
    ],
    visualBoxes: [
      { label: `${a}²`, value: String(a * a), tone: 'indigo' },
      { op: '+' },
      { label: `∛${cCube}`, value: String(c), tone: 'violet' },
      { op: '+' },
      { label: `${x3}×${y1}`, value: String(x3 * y1), tone: 'sky' },
      { op: '−' },
      { label: `${t1}×${m1}`, value: String(t1 * m1), tone: 'rose' },
      { op: '=' },
      { label: 'Answer', value: fmtNum(finalAns), tone: 'emerald' }
    ],
    options,
    correctKey,
    answerDisplay: fmtNum(finalAns)
  };
}

// ==================== MODULE 06: MENTAL MATH SECRETS & MAGIC TRICKS ====================
// Arthur Benjamin's Secrets of Mental Math + Indian Banking Topper Tricks
// STRICTLY: × max 3×2 (NO 3×3!), +/− max 4-digit, Sq ≤ 50², Cb ≤ 30³, Tables 11–30
function genSecretsQuestion(difficulty) {
  const prePool = [
    'complementSub', 'leftToRightAdd', 'magic37', 'magic11', 'magic99', 'magic999',
    'evenGap', 'consecutive', 'ends5Sq', 'near50Sq', 'sameTensSum10', 'sameUnitTens10',
    'doubleHalf', 'times125', 'primeTable'
  ];
  const mainsPool = [
    'friendlyProduct', 'factoring3x2', 'factoring11_3x2', 'closeTogether2x2',
    'subRound3x2', 'complementSub', 'magic37', 'magic999', 'evenGap', 'near50Sq',
    'times25_3dig', 'secretsCombo'
  ];
  const mode = pick(difficulty === 'mains' ? mainsPool : prePool);

  if (mode === 'complementSub') {
    const a = randInt(difficulty === 'mains' ? 2100 : 1050, 9899); // max 4-digit!
    const b = randInt(320, Math.min(a - 150, 4899)); // max 4-digit!
    const ans = a - b;
    const roundB = Math.ceil(b / 100) * 100;
    const comp = roundB - b;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -11, 11, -9, 9]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} − ${b} = ?`,
      tag: 'Complement',
      hints: [
        `Don't borrow right-to-left! Round ${b} UP to ${roundB}.`,
        `Subtract left-to-right: ${a} − ${roundB} = ${a - roundB}.`,
        `Add back the complement of ${b} (to ${roundB}): + ${comp}!`
      ],
      shortcutSteps: [
        `Overshoot: ${a} − ${roundB} = ${a - roundB}.`,
        `Complement added back: ${roundB} − ${b} = ${comp}.`,
        `Answer: ${a - roundB} + ${comp} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a} − ${roundB}`, value: String(a - roundB), tone: 'indigo' },
        { op: '+' },
        { label: 'Complement', value: String(comp), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'leftToRightAdd') {
    const a = randInt(1250, 5890); // max 4-digit!
    const b = randInt(340, 3990); // max 4-digit!
    const ans = a + b;
    const th = Math.floor(b / 1000) * 1000;
    const hu = Math.floor((b % 1000) / 100) * 100;
    const rest = b % 100;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -12, 12]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} + ${b} = ?`,
      tag: 'Left-to-Right',
      hints: [
        `Add big chunks left-to-right (Benjamin Ch.1)!`,
        th > 0 ? `Start: ${a} + ${th} = ${a + th}, then + ${hu} = ${a + th + hu}.` : `Start: ${a} + ${hu} = ${a + hu}.`,
        `Finally add remaining ${rest}!`
      ],
      shortcutSteps: [
        `Add thousands & hundreds: ${a} + ${th + hu} = ${a + th + hu}.`,
        `Add tens & ones: ${a + th + hu} + ${rest} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `Start`, value: String(a), tone: 'indigo' },
        { op: '+' },
        { label: `Chunks`, value: String(th + hu), tone: 'sky' },
        { op: '+' },
        { label: `Tail`, value: String(rest), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'friendlyProduct') {
    const pairs = [
      { a: 43, f1: 7, f2: 8, mid: 301 },
      { a: 43, f1: 7, f2: 6, mid: 301 },
      { a: 67, f1: 3, f2: 8, mid: 201 },
      { a: 67, f1: 6, f2: 7, mid: 402 },
      { a: 67, f1: 3, f2: 9, mid: 201 },
      { a: 89, f1: 9, f2: 8, mid: 801 },
      { a: 89, f1: 9, f2: 6, mid: 801 },
      { a: 29, f1: 7, f2: 8, mid: 203 },
      { a: 29, f1: 7, f2: 6, mid: 203 },
      { a: 44, f1: 7, f2: 6, mid: 308 },
      { a: 63, f1: 8, f2: 7, mid: 504 },
      { a: 78, f1: 9, f2: 4, mid: 702 },
      { a: 56, f1: 9, f2: 7, mid: 504 },
      { a: 34, f1: 3, f2: 9, mid: 102 },
      { a: 76, f1: 4, f2: 8, mid: 304 }
    ];
    const p = pick(pairs);
    const b = p.f1 * p.f2; // 2-digit!
    const ans = p.a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -p.a, p.a, -8, 8, -12, 12]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${p.a} × ${b} = ?`,
      tag: 'Friendly Product',
      hints: [
        `Factor ${b} into ${p.f1} × ${p.f2} to hit a "0-in-the-middle" product!`,
        `Look! ${p.a} × ${p.f1} = ${p.mid} (zero in the middle!).`,
        `Now multiply ${p.mid} × ${p.f2} effortlessly!`
      ],
      shortcutSteps: [
        `Factor ${b} = ${p.f1} × ${p.f2}.`,
        `Friendly product: ${p.a} × ${p.f1} = ${p.mid}.`,
        `Finish: ${p.mid} × ${p.f2} = ${fmtNum(ans)}!`
      ],
      visualBoxes: [
        { label: `${p.a} × ${p.f1}`, value: String(p.mid), tone: 'violet' },
        { op: `× ${p.f2}` },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'factoring3x2') {
    const a = randInt(212, 897); // 3-digit
    const [f1, f2] = pick([[8, 7], [9, 7], [9, 8], [7, 6], [8, 6], [7, 4], [8, 4], [9, 6]]);
    const b = f1 * f2; // 2-digit (3×2 ONLY!)
    const mid = a * f1;
    const ans = mid * f2;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -14, 14, -a, a]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Factor 3×2',
      hints: [
        `ZERO-addition trick (Benjamin Ch.8): factor ${b} into ${f1} × ${f2}!`,
        `First compute ${a} × ${f1} left-to-right = ${fmtNum(mid)}.`,
        `Now multiply ${fmtNum(mid)} × ${f2}.`
      ],
      shortcutSteps: [
        `Split ${b} = ${f1} × ${f2}.`,
        `Step 1: ${a} × ${f1} = ${fmtNum(mid)}.`,
        `Step 2: ${fmtNum(mid)} × ${f2} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a} × ${f1}`, value: fmtNum(mid), tone: 'indigo' },
        { op: `× ${f2}` },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'factoring11_3x2') {
    const a = randInt(213, 894); // 3-digit
    const k = pick([2, 3, 4, 5, 6, 7, 8]);
    const b = 11 * k; // 2-digit composite of 11 (3×2 ONLY!)
    const mid = a * 11;
    const ans = mid * k;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -11, 11, -100, 100, -a, a]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Factor ×11',
      hints: [
        `Spot the multiple of 11! Factor ${b} = 11 × ${k}.`,
        `Do Magic ×11 first: ${a} × 11 = ${fmtNum(mid)}.`,
        `Multiply ${fmtNum(mid)} × ${k} left-to-right!`
      ],
      shortcutSteps: [
        `Factor ${b} = 11 × ${k}.`,
        `Magic ×11: ${a} × 11 = ${fmtNum(mid)}.`,
        `Finish: ${fmtNum(mid)} × ${k} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a} × 11`, value: fmtNum(mid), tone: 'amber' },
        { op: `× ${k}` },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'closeTogether2x2') {
    const z = pick([60, 70, 80, 90, 100]);
    const sign = z === 100 ? -1 : pick([-1, 1]);
    const d1 = randInt(2, 8);
    let d2 = randInt(2, 8);
    if (d1 === d2) d2 += 1;
    const a = z + sign * d1;
    const b = z + sign * d2;
    const ans = a * b;
    const sumPart = a + sign * d2; // z + a_off + b_off
    const prodPart = d1 * d2;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -4, 4, -8, 8, -12, 12]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Close-Together',
      hints: [
        `Both numbers hug base ${z}! Use (z+d₁)(z+d₂) = z(z+d₁+d₂) + d₁d₂.`,
        `Cross sum: ${a} ${sign > 0 ? '+' : '−'} ${d2} = ${sumPart} → × ${z} = ${z * sumPart}.`,
        `Add product of offsets: ${d1} × ${d2} = ${prodPart}!`
      ],
      shortcutSteps: [
        `Base z = ${z}, offsets ${sign > 0 ? '+' : '−'}${d1} & ${sign > 0 ? '+' : '−'}${d2}.`,
        `Anchor: ${z} × ${sumPart} = ${fmtNum(z * sumPart)}.`,
        `Add (+${prodPart}): ${fmtNum(z * sumPart)} + ${prodPart} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${z} × ${sumPart}`, value: fmtNum(z * sumPart), tone: 'sky' },
        { op: '+' },
        { label: `${d1} × ${d2}`, value: String(prodPart), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'subRound3x2') {
    const base = pick([200, 300, 400, 500, 600, 700, 800, 900]);
    const gap = randInt(2, 6);
    const a = base - gap; // 3-digit
    const b = randInt(12, 29); // 2-digit (3×2 ONLY!)
    const ans = a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-b, b, -10, 10, -20, 20, -100, 100]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Sub-Rounding',
      hints: [
        `${a} is just ${gap} below ${base}! Overshoot first.`,
        `${base} × ${b} = ${fmtNum(base * b)}.`,
        `Subtract ${gap} × ${b} = ${gap * b}!`
      ],
      shortcutSteps: [
        `Rewrite ${a} = ${base} − ${gap}.`,
        `Base: ${base} × ${b} = ${fmtNum(base * b)}.`,
        `Subtract ${gap} × ${b} = ${gap * b} → ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${base} × ${b}`, value: fmtNum(base * b), tone: 'indigo' },
        { op: '−' },
        { label: `${gap} × ${b}`, value: String(gap * b), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'magic37') {
    const k = randInt(2, 9);
    const m = 3 * k;
    const ans = 37 * m;
    const { options, correctKey } = makeNumericOptions(ans, [-111, 111, -37, 37, -10, 10, -20, 20]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `37 × ${m} = ?`,
      tag: 'Magic 37',
      hints: [
        `37 × 3 = 111!`,
        `Divide ${m} by 3 → ${k}.`,
        `Triple that digit: ${k}${k}${k}!`
      ],
      shortcutSteps: [
        `Split ${m} = 3 × ${k}.`,
        `37 × 3 × ${k} = 111 × ${k} = ${ans}.`
      ],
      visualBoxes: [
        { label: '37 × 3', value: '111', tone: 'violet' },
        { op: `× ${k}` },
        { label: 'Answer', value: String(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: String(ans)
    };
  }

  if (mode === 'magic11') {
    const a = randInt(difficulty === 'mains' ? 215 : 34, difficulty === 'mains' ? 987 : 98);
    const ans = a * 11;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -11, 11, -20, 20, -100, 100]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × 11 = ?`,
      tag: 'Magic ×11',
      hints: [
        `Add adjacent digits right-to-left, keeping ends!`,
        `Carry 1 whenever a pair sums to 10 or more.`,
        `Check: 10×${a} + ${a} confirms your answer!`
      ],
      shortcutSteps: [
        `Apply ×11 sandwich/adjacent-sum rule to ${a}.`,
        `Equivalently: ${a * 10} + ${a} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: '10 × n', value: fmtNum(a * 10), tone: 'indigo' },
        { op: '+' },
        { label: '1 × n', value: String(a), tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'magic99') {
    const a = randInt(112, 879); // 3×2 ONLY!
    const ans = a * 99;
    const { options, correctKey } = makeNumericOptions(ans, [-99, 99, -10, 10, -100, 100, -11, 11]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × 99 = ?`,
      tag: 'Magic ×99',
      hints: [
        `Use 100n − n instead of multiplying by 99!`,
        `${a} × 100 = ${fmtNum(a * 100)}.`,
        `Subtract ${a} cleanly using complements!`
      ],
      shortcutSteps: [
        `Rewrite 99 = 100 − 1.`,
        `${fmtNum(a * 100)} − ${a} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: '100 × n', value: fmtNum(a * 100), tone: 'indigo' },
        { op: '−' },
        { label: 'n', value: String(a), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'magic999') {
    const a = randInt(12, 98); // STRICTLY 2-digit × 999 (NO 3×3!)
    const ans = a * 999;
    const left = a - 1;
    const right = 999 - left;
    const { options, correctKey } = makeNumericOptions(ans, [-999, 999, -10, 10, -100, 100, -11, 11]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × 999 = ?`,
      tag: 'Magic ×999',
      hints: [
        `2-digit × 999 shortcut: Left = n − 1, Right = 999 − Left!`,
        `Left part: ${a} − 1 = ${left}.`,
        `Right part: 999 − ${left} = ${right}. Glue them!`
      ],
      shortcutSteps: [
        `Left = ${a} − 1 = ${left}.`,
        `Right = 999 − ${left} = ${right}.`,
        `Glue: ${left}${String(right).padStart(3, '0')} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: 'n − 1', value: String(left), tone: 'amber' },
        { op: '|' },
        { label: '999 − (n−1)', value: String(right).padStart(3, '0'), tone: 'violet' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'evenGap') {
    const m = randInt(15, 50); // STRICTLY ≤ 50²!
    const d = pick([1, 2, 3, 4]);
    const a = m - d, b = m + d;
    const ans = a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-4, 4, -8, 8, -10, 10, -16, 16, -2, 2]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Even Gap',
      hints: [
        `Spot the midpoint! Both sit at distance ${d} from ${m}.`,
        `Use (m−d)(m+d) = m² − d².`,
        `${m}² = ${m * m}. Subtract ${d}² = ${d * d}!`
      ],
      shortcutSteps: [
        `Midpoint m = ${m}, gap d = ${d}.`,
        `${m}² − ${d}² = ${m * m} − ${d * d} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${m}²`, value: String(m * m), tone: 'sky' },
        { op: '−' },
        { label: `${d}²`, value: String(d * d), tone: 'rose' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'consecutive') {
    const n = randInt(12, 49); // STRICTLY ≤ 50!
    const ans = n * (n + 1);
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -n, n, -12, 12, -20, 20]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${n} × ${n + 1} = ?`,
      tag: 'Consecutive',
      hints: [
        `Consecutive integers! Use n(n+1) = n² + n.`,
        `Recall ${n}² = ${n * n}.`,
        `Add ${n} to ${n * n}!`
      ],
      shortcutSteps: [
        `Use n² + n with n = ${n}.`,
        `${n * n} + ${n} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${n}²`, value: String(n * n), tone: 'indigo' },
        { op: '+' },
        { label: 'n', value: String(n), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'ends5Sq') {
    const t = pick([1, 2, 3, 4]); // 15, 25, 35, 45 (ALL ≤ 50!)
    const n = t * 10 + 5;
    const ans = n * n;
    const { options, correctKey } = makeNumericOptions(ans, [-100, 100, -50, 50, -25, 25, -200, 200]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${n}² = ?`,
      tag: 'Ends in 5',
      hints: [
        `For any number ending in 5: n(n+1) | 25!`,
        `Left part: ${t} × ${t + 1} = ${t * (t + 1)}.`,
        `Stick 25 at the end!`
      ],
      shortcutSteps: [
        `${t} × (${t}+1) = ${t * (t + 1)}.`,
        `Attach 25 → ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${t} × ${t + 1}`, value: String(t * (t + 1)), tone: 'amber' },
        { op: '|' },
        { label: '5²', value: '25', tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'near50Sq') {
    const n = randInt(41, 49); // STRICTLY ≤ 50²!
    const d = 50 - n;
    const ans = n * n;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -4, 4]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${n}² = ?`,
      tag: 'Near-50 Sq',
      hints: [
        `Distance below 50: d = 50 − ${n} = ${d}.`,
        `Left = 25 − d = ${25 - d}.`,
        `Right = d² (2 digits!) = ${String(d * d).padStart(2, '0')}.`
      ],
      shortcutSteps: [
        `d = 50 − ${n} = ${d}.`,
        `Left: 25 − ${d} = ${25 - d} | Right: ${String(d * d).padStart(2, '0')}.`,
        `Answer: ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `25 − ${d}`, value: String(25 - d), tone: 'violet' },
        { op: '|' },
        { label: `${d}²`, value: String(d * d).padStart(2, '0'), tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'sameTensSum10') {
    const t = randInt(2, 9);
    const u1 = randInt(1, 9);
    const u2 = 10 - u1;
    const a = t * 10 + u1, b = t * 10 + u2;
    const ans = a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -4, 4]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Unit Sum 10',
      hints: [
        `Same tens digit (${t}) & units add to 10 (${u1}+${u2}=10)!`,
        `Left: ${t} × ${t + 1} = ${t * (t + 1)}.`,
        `Right: ${u1} × ${u2} = ${String(u1 * u2).padStart(2, '0')}.`
      ],
      shortcutSteps: [
        `Left: ${t} × (${t}+1) = ${t * (t + 1)}.`,
        `Right: ${u1} × ${u2} = ${String(u1 * u2).padStart(2, '0')}.`,
        `Glue: ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${t} × ${t + 1}`, value: String(t * (t + 1)), tone: 'indigo' },
        { op: '|' },
        { label: `${u1} × ${u2}`, value: String(u1 * u2).padStart(2, '0'), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'sameUnitTens10') {
    const u = randInt(2, 9);
    const t1 = randInt(2, 8);
    const t2 = 10 - t1;
    const a = t1 * 10 + u, b = t2 * 10 + u;
    const ans = a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -100, 100, -6, 6]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Tens Sum 10',
      hints: [
        `Same unit (${u}) & tens digits add to 10 (${t1}+${t2}=10)!`,
        `Left: (${t1}×${t2}) + ${u} = ${t1 * t2 + u}.`,
        `Right: ${u}² = ${String(u * u).padStart(2, '0')}.`
      ],
      shortcutSteps: [
        `Left: ${t1 * t2} + ${u} = ${t1 * t2 + u}.`,
        `Right: ${u}² = ${String(u * u).padStart(2, '0')}.`,
        `Glue: ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${t1}×${t2}+${u}`, value: String(t1 * t2 + u), tone: 'violet' },
        { op: '|' },
        { label: `${u}²`, value: String(u * u).padStart(2, '0'), tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'doubleHalf') {
    const a = pick([15, 25, 35, 45, 55, 65, 75, 85]);
    const b = pick([12, 14, 16, 18, 22, 24, 26, 28, 32, 36, 44]);
    const ans = a * b;
    const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -30, 30, -50, 50]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × ${b} = ?`,
      tag: 'Double & Half',
      hints: [
        `Double ${a} to get a clean trailing zero: ${a * 2}!`,
        `Halve ${b} to balance: ${b / 2}.`,
        `Now multiply ${a * 2} × ${b / 2}!`
      ],
      shortcutSteps: [
        `Double ${a} → ${a * 2}; Halve ${b} → ${b / 2}.`,
        `Compute: ${a * 2} × ${b / 2} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: 'Double', value: String(a * 2), tone: 'amber' },
        { op: '×' },
        { label: 'Half', value: String(b / 2), tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'times125') {
    const k = randInt(2, 12);
    const a = k * 8; // STRICTLY 2-digit (16 to 96) so NO 3×3!
    const ans = a * 125;
    const { options, correctKey } = makeNumericOptions(ans, [-125, 125, -250, 250, -500, 500, -1000, 1000]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × 125 = ?`,
      tag: 'Magic ×125',
      hints: [
        `125 = 1000 ÷ 8!`,
        `Divide ${a} by 8 first → ${k}.`,
        `Stick 3 zeros on the right!`
      ],
      shortcutSteps: [
        `(${a} ÷ 8) × 1000 = ${k} × 1000 = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a} ÷ 8`, value: String(k), tone: 'indigo' },
        { op: '× 1000' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'times25_3dig') {
    const k = randInt(28, 198);
    const a = k * 4; // 3-digit × 25 (2-digit) — strictly NO 3×3!
    if (a > 996) return genSecretsQuestion(difficulty);
    const ans = a * 25;
    const { options, correctKey } = makeNumericOptions(ans, [-25, 25, -50, 50, -100, 100, -250, 250]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${a} × 25 = ?`,
      tag: 'Magic ×25',
      hints: [
        `25 = 100 ÷ 4!`,
        `Divide ${a} by 4 → ${k}.`,
        `Attach 00!`
      ],
      shortcutSteps: [
        `(${a} ÷ 4) × 100 = ${k} × 100 = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${a} ÷ 4`, value: String(k), tone: 'sky' },
        { op: '× 100' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'primeTable') {
    const p = pick(PRIMES); // 13, 17, 19, 23, 29, 31, 37, 41, 43, 47
    const m = randInt(11, 29); // 2×2 prime × table(11-30)
    const ans = p * m;
    const { options, correctKey } = makeNumericOptions(ans, [-p, p, -10, 10, -20, 20, -6, 6]);
    return {
      moduleId: 'secrets',
      difficulty,
      prompt: `${p} × ${m} = ?`,
      tag: 'Prime × Table',
      hints: [
        `Split the cleaner factor: ${p} × (${Math.floor(m / 10) * 10} + ${m % 10}).`,
        `${p} × ${Math.floor(m / 10) * 10} = ${p * Math.floor(m / 10) * 10}.`,
        `Add ${p} × ${m % 10} = ${p * (m % 10)}!`
      ],
      shortcutSteps: [
        `Split ${m} = ${Math.floor(m / 10) * 10} + ${m % 10}.`,
        `${p * Math.floor(m / 10) * 10} + ${p * (m % 10)} = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: `${p} × ${Math.floor(m / 10) * 10}`, value: String(p * Math.floor(m / 10) * 10), tone: 'indigo' },
        { op: '+' },
        { label: `${p} × ${m % 10}`, value: String(p * (m % 10)), tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  // Mains combo: Magic 37 + Even Gap + Near-50 Sq + 2-dig×99/999 (all capped!)
  const k = randInt(3, 9);
  const m37 = 3 * k;
  const v1 = 37 * m37;

  const mid = randInt(20, 48);
  const gap = pick([1, 2, 3]);
  const e1 = mid - gap, e2 = mid + gap;
  const v2 = e1 * e2;

  const a99 = randInt(12, 88); // 2-dig × 99
  const v3 = a99 * 99;

  const ans = v3 + v1 - v2;
  if (ans <= 100 || ans > 9999) return genSecretsQuestion(difficulty);
  const { options, correctKey } = makeNumericOptions(ans, [-10, 10, -20, 20, -11, 11, -37, 37, -100, 100]);
  return {
    moduleId: 'secrets',
    difficulty,
    prompt: `${a99} × 99 + 37 × ${m37} − ${e1} × ${e2} = ?`,
    tag: 'Mains Trio',
    hints: [
      `${a99} × 99 = ${a99 * 100} − ${a99} = ${fmtNum(v3)}.`,
      `Magic 37: 37 × ${m37} = ${k}${k}${k} (${v1}).`,
      `Even Gap: ${e1} × ${e2} = ${mid}² − ${gap}² = ${v2}. Combine!`
    ],
    shortcutSteps: [
      `Magic ×99: ${a99} × 99 = ${fmtNum(v3)}.`,
      `Magic 37: 37 × (3×${k}) = ${v1}.`,
      `Even Gap: ${mid}² − ${gap}² = ${mid * mid} − ${gap * gap} = ${v2}.`,
      `Combine: ${fmtNum(v3)} + ${v1} − ${v2} = ${fmtNum(ans)}.`
    ],
    visualBoxes: [
      { label: `${a99}×99`, value: fmtNum(v3), tone: 'indigo' },
      { op: '+' },
      { label: `37×${m37}`, value: String(v1), tone: 'violet' },
      { op: '−' },
      { label: `${e1}×${e2}`, value: String(v2), tone: 'rose' },
      { op: '=' },
      { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
    ],
    options,
    correctKey,
    answerDisplay: fmtNum(ans)
  };
}

// ==================== PUBLIC API ====================
const GENERATOR_MAP = {
  percent: genPercentQuestion,
  approx: genApproxQuestion,
  elimination: genEliminationQuestion,
  division: genDivisionQuestion,
  bodmas: genBodmasQuestion,
  secrets: genSecretsQuestion
};

export function generateQuestion(moduleId, difficulty = 'pre', recentPrompts = []) {
  const diff = normalizeDiff(difficulty);
  const fn = GENERATOR_MAP[moduleId] || genPercentQuestion;
  const recentSet = recentPrompts instanceof Set ? recentPrompts : new Set(recentPrompts);

  for (let attempt = 0; attempt < 45; attempt++) {
    const q = fn(diff);
    if (!recentSet.has(q.prompt)) return q;
  }
  return fn(diff);
}

export function generateQuestionSet(moduleId, count = 5, difficulty = 'pre', recentPrompts = []) {
  const seen = new Set(recentPrompts instanceof Set ? recentPrompts : recentPrompts);
  const out = [];
  for (let i = 0; i < count; i++) {
    const q = generateQuestion(moduleId, difficulty, seen);
    seen.add(q.prompt);
    out.push(q);
  }
  return out;
}
