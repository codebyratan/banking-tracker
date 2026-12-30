// Programmatic exam-level question & 5-option distractor engine for all 5 modules
// Supports two difficulties: 'prelims' and 'mains'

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
  const abs = Math.abs(Math.round(n));
  if (abs === 0) return 0;
  if (n < 0) {
    const m = ((Math.round(n) % 9) + 9) % 9;
    return m === 0 ? 9 : m;
  }
  return ((abs - 1) % 9) + 1;
}

function fmtNum(n) {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toLocaleString('en-IN') : rounded.toFixed(2);
}

function makeNumericOptions(correct, offsets, formatter = (v) => String(v)) {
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
  // Fallback if unique pool ran short
  let step = 1;
  while (list.length < 5) {
    const cand = Math.round((correct + step * (Math.random() > 0.5 ? 1 : -1)) * 100) / 100;
    const lbl = formatter(cand);
    if (cand > 0 && !used.has(lbl)) {
      used.add(lbl);
      list.push({ label: lbl, value: cand, isCorrect: false });
    }
    step += 1;
  }
  const shuffled = shuffle(list);
  return {
    options: shuffled.map((o, i) => ({ key: ['A', 'B', 'C', 'D', 'E'][i], label: o.label, value: o.value })),
    correctKey: ['A', 'B', 'C', 'D', 'E'][shuffled.findIndex(o => o.isCorrect)]
  };
}

// ==================== MODULE 1: SMART PERCENTAGE SPLITTING & FLIPPING ====================
function genPercentQuestion(difficulty) {
  const mode = pick(difficulty === 'mains' ? ['split', 'flip', 'combo', 'fraction'] : ['split', 'flip', 'fraction']);

  if (mode === 'split') {
    const p = pick(difficulty === 'mains'
      ? [46, 48, 52, 54, 72, 76, 88, 92, 108, 112]
      : [48, 52, 49, 51, 95, 98, 105, 45, 55]);
    const base = pick(difficulty === 'mains'
      ? [450, 650, 750, 850, 950, 1250, 1450, 1650]
      : [250, 350, 450, 600, 650, 800, 850, 900]);
    const ans = (p * base) / 100;
    const anchor = p >= 85 ? 100 : 50;
    const diff = p - anchor;
    const sign = diff >= 0 ? '+' : '−';
    const anchorVal = (anchor * base) / 100;
    const adjVal = (Math.abs(diff) * base) / 100;

    const { options, correctKey } = makeNumericOptions(
      ans,
      [-adjVal * 2, adjVal, -adjVal, base * 0.01, -base * 0.01, 10, -10, 20, -20, 5, -5],
      fmtNum
    );

    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${p}% of ${base} = ?`,
      tag: 'Anchor Split',
      hints: [
        `Spot the nearest clean anchor to ${p}% — use ${anchor}%.`,
        `Calculate ${anchor}% of ${base} = ${fmtNum(anchorVal)}. Now find ${Math.abs(diff)}% of ${base}.`,
        `1% of ${base} = ${fmtNum(base / 100)}, so ${Math.abs(diff)}% = ${fmtNum(adjVal)}. Combine with ${anchorVal}!`
      ],
      shortcutSteps: [
        `Split ${p}% as ${anchor}% ${sign} ${Math.abs(diff)}%.`,
        `${anchor}% of ${base} = ${fmtNum(anchorVal)}.`,
        `${Math.abs(diff)}% of ${base} = ${fmtNum(adjVal)} (since 1% = ${fmtNum(base / 100)}).`,
        `Combine: ${fmtNum(anchorVal)} ${sign} ${fmtNum(adjVal)} = ${fmtNum(ans)}.`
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
    const base = pick(difficulty === 'mains' ? [250, 500, 1250, 750] : [250, 500, 200, 400]);
    const p = pick([24, 32, 36, 44, 48, 56, 64, 68, 72, 84, 88, 96]);
    const ans = (p * base) / 100;
    const mult = base / 100;
    const { options, correctKey } = makeNumericOptions(
      ans,
      [-8, 8, -12, 12, -16, 16, -24, 24, -4, 4],
      fmtNum
    );
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${p}% of ${base} = ?`,
      tag: 'Flip Trick',
      hints: [
        `Don't multiply ${p} × ${base} directly! Flip the percentage: X% of Y = Y% of X.`,
        `Rewrite as ${base}% of ${p}, which is simply ${mult} × ${p}.`,
        `Split ${mult} into whole + half/quarter and add mentally.`
      ],
      shortcutSteps: [
        `Flip trick: ${p}% of ${base} = ${base}% of ${p}.`,
        `That equals ${mult} × ${p}.`,
        `Answer = ${fmtNum(ans)}.`
      ],
      visualBoxes: [
        { label: 'Flip It', value: `${base}% of ${p}`, tone: 'amber' },
        { op: '→' },
        { label: 'Multiply', value: `${mult} × ${p}`, tone: 'sky' },
        { op: '=' },
        { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
      ],
      options,
      correctKey,
      answerDisplay: fmtNum(ans)
    };
  }

  if (mode === 'fraction') {
    const fracs = difficulty === 'mains'
      ? [
          { pct: '37.5%', num: 3, den: 8 },
          { pct: '62.5%', num: 5, den: 8 },
          { pct: '87.5%', num: 7, den: 8 },
          { pct: '83.33%', num: 5, den: 6 },
          { pct: '112.5%', num: 9, den: 8 },
          { pct: '42.85%', num: 3, den: 7 }
        ]
      : [
          { pct: '12.5%', num: 1, den: 8 },
          { pct: '37.5%', num: 3, den: 8 },
          { pct: '62.5%', num: 5, den: 8 },
          { pct: '16.66%', num: 1, den: 6 },
          { pct: '14.28%', num: 1, den: 7 },
          { pct: '66.66%', num: 2, den: 3 }
        ];
    const f = pick(fracs);
    const k = randInt(difficulty === 'mains' ? 50 : 25, difficulty === 'mains' ? 140 : 95);
    const base = f.den * k;
    const ans = f.num * k;
    const { options, correctKey } = makeNumericOptions(
      ans,
      [k, -k, 10, -10, 20, -20, 15, -15, 5, -5],
      fmtNum
    );
    return {
      moduleId: 'percent',
      difficulty,
      prompt: `${f.pct} of ${base} = ?`,
      tag: 'Fraction Swap',
      hints: [
        `Convert ${f.pct} into its standard fraction!`,
        `${f.pct} = ${f.num}/${f.den}. Always divide FIRST.`,
        `${base} ÷ ${f.den} = ${k}. Now multiply by ${f.num}.`
      ],
      shortcutSteps: [
        `Recognize ${f.pct} = ${f.num}/${f.den}.`,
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

  // Mains combo: X% of Y ± Z% of 250
  const base1 = pick([400, 600, 800, 560, 720]);
  const f1 = pick([{ pct: '37.5%', num: 3, den: 8 }, { pct: '62.5%', num: 5, den: 8 }]);
  const t1 = (f1.num * base1) / f1.den;
  const p2 = pick([16, 24, 32, 48, 56, 64]);
  const t2 = (p2 * 250) / 100;
  const op = Math.random() > 0.4 ? '+' : '−';
  const ans = op === '+' ? t1 + t2 : t1 - t2;
  const { options, correctKey } = makeNumericOptions(
    ans,
    [-10, 10, -20, 20, -15, 15, -30, 30, -5, 5],
    fmtNum
  );
  return {
    moduleId: 'percent',
    difficulty,
    prompt: `${f1.pct} of ${base1} ${op} ${p2}% of 250 = ?`,
    tag: 'Combo Split',
    hints: [
      `Break into two independent mental pieces: ${f1.pct} = ${f1.num}/${f1.den}, and flip the second term.`,
      `First term: ${base1} ÷ ${f1.den} × ${f1.num} = ${t1}.`,
      `Second term: 250% of ${p2} = 2.5 × ${p2} = ${t2}.`
    ],
    shortcutSteps: [
      `${f1.pct} of ${base1} = (${f1.num}/${f1.den}) × ${base1} = ${t1}.`,
      `Flip: ${p2}% of 250 = 250% of ${p2} = 2.5 × ${p2} = ${t2}.`,
      `Combine: ${t1} ${op} ${t2} = ${fmtNum(ans)}.`
    ],
    visualBoxes: [
      { label: `${f1.pct} of ${base1}`, value: fmtNum(t1), tone: 'violet' },
      { op },
      { label: `250% of ${p2}`, value: fmtNum(t2), tone: 'amber' },
      { op: '=' },
      { label: 'Answer', value: fmtNum(ans), tone: 'emerald' }
    ],
    options,
    correctKey,
    answerDisplay: fmtNum(ans)
  };
}

// ==================== MODULE 2: BIG NUMBER APPROXIMATION ====================
function genApproxQuestion(difficulty) {
  const pctChoices = difficulty === 'mains'
    ? [
        { raw: 47.89, clean: 48 }, { raw: 62.41, clean: 62.5 },
        { raw: 37.62, clean: 37.5 }, { raw: 74.88, clean: 75 },
        { raw: 24.92, clean: 25 }, { raw: 54.94, clean: 55 }
      ]
    : [
        { raw: 49.89, clean: 50 }, { raw: 24.92, clean: 25 },
        { raw: 19.95, clean: 20 }, { raw: 39.88, clean: 40 },
        { raw: 29.91, clean: 30 }, { raw: 44.96, clean: 45 }
      ];

  const pc = pick(pctChoices);
  const baseClean = pick([480, 640, 720, 800, 840, 960, 1200]);
  const baseRaw = (baseClean + (Math.random() > 0.5 ? -0.3 : 0.2)).toFixed(1);
  const t1 = Math.round((pc.clean * baseClean) / 100);

  const aClean = randInt(difficulty === 'mains' ? 18 : 12, difficulty === 'mains' ? 32 : 24);
  const bClean = randInt(difficulty === 'mains' ? 13 : 9, difficulty === 'mains' ? 23 : 16);
  const aRaw = (aClean + pick([-0.08, 0.09, -0.11, 0.12])).toFixed(2);
  const bRaw = (bClean + pick([-0.1, 0.08, -0.09, 0.11])).toFixed(2);
  const t2 = aClean * bClean;

  const includeRoot = difficulty === 'mains' || Math.random() > 0.45;
  let prompt = `${pc.raw}% of ${baseRaw} + ${aRaw} × ${bRaw} ≈ ?`;
  let ans = t1 + t2;
  let rootInfo = null;

  if (includeRoot) {
    const r = pick([18, 21, 22, 24, 25, 27, 29, 31, 32, 35]);
    const sqRaw = (r * r + pick([-0.2, 0.3, -0.4, 0.2])).toFixed(1);
    const opRoot = Math.random() > 0.5 ? '+' : '−';
    prompt = `${pc.raw}% of ${baseRaw} + ${aRaw} × ${bRaw} ${opRoot} √(${sqRaw}) ≈ ?`;
    ans = opRoot === '+' ? t1 + t2 + r : t1 + t2 - r;
    rootInfo = { r, sqRaw, opRoot };
  }

  // Wide enough gaps so the rounded answer is unambiguously closest
  const gap = difficulty === 'mains' ? 12 : 18;
  const { options, correctKey } = makeNumericOptions(
    ans,
    [gap, -gap, gap * 2, -gap * 2, gap * 3, -gap * 3],
    (v) => String(Math.round(v))
  );

  const steps = [
    `Round cleanly: ${pc.raw}% of ${baseRaw} → ${pc.clean}% of ${baseClean} = ${t1}.`,
    `Round multipliers (compensating errors): ${aRaw} × ${bRaw} → ${aClean} × ${bClean} = ${t2}.`
  ];
  const boxes = [
    { label: `${pc.clean}% of ${baseClean}`, value: String(t1), tone: 'indigo' },
    { op: '+' },
    { label: `${aClean} × ${bClean}`, value: String(t2), tone: 'sky' }
  ];
  if (rootInfo) {
    steps.push(`Nearest perfect square: √(${rootInfo.sqRaw}) ≈ √${rootInfo.r * rootInfo.r} = ${rootInfo.r}.`);
    boxes.push({ op: rootInfo.opRoot });
    boxes.push({ label: `√${rootInfo.r * rootInfo.r}`, value: String(rootInfo.r), tone: 'violet' });
  }
  steps.push(`Combine: ≈ ${ans}.`);
  boxes.push({ op: '≈' });
  boxes.push({ label: 'Closest', value: String(ans), tone: 'emerald' });

  return {
    moduleId: 'approx',
    difficulty,
    prompt,
    tag: 'Rounding',
    hints: [
      `Ignore tiny decimals first: round ${pc.raw}% → ${pc.clean}% and ${baseRaw} → ${baseClean}.`,
      `First term ≈ ${t1}. Now round ${aRaw} × ${bRaw} → ${aClean} × ${bClean} = ${t2}.`,
      rootInfo ? `Recall nearest square for √(${rootInfo.sqRaw}) → ${rootInfo.r}. Combine all three!` : `Add ${t1} + ${t2} and pick the closest option.`
    ],
    shortcutSteps: steps,
    visualBoxes: boxes,
    options,
    correctKey,
    answerDisplay: `≈ ${ans}`
  };
}

// ==================== MODULE 3: UNIT DIGIT & DIGITAL SUM (OPTION ELIMINATION) ====================
// Guaranteed EXACT integers (no division!), and correct option is UNIQUE under (Unit Digit + Digital Sum)
function genEliminationQuestion(difficulty) {
  let expr = '';
  let ans = 0;
  let uStep = '';
  let dsStep = '';
  let opMode = pick(['add', 'sub', 'sq']);

  if (opMode === 'add') {
    const a = randInt(difficulty === 'mains' ? 210 : 120, difficulty === 'mains' ? 790 : 490);
    const b = randInt(difficulty === 'mains' ? 17 : 12, difficulty === 'mains' ? 48 : 34);
    const c = randInt(difficulty === 'mains' ? 190 : 110, difficulty === 'mains' ? 680 : 450);
    const d = randInt(difficulty === 'mains' ? 13 : 11, difficulty === 'mains' ? 39 : 29);
    ans = a * b + c * d;
    expr = `${a} × ${b} + ${c} × ${d} = ?`;
    const u1 = (a % 10) * (b % 10) % 10;
    const u2 = (c % 10) * (d % 10) % 10;
    uStep = `(${a % 10}×${b % 10}) + (${c % 10}×${d % 10}) → ${u1} + ${u2} → ends in ${(u1 + u2) % 10}`;
    const ds1 = digitalSum(digitalSum(a) * digitalSum(b));
    const ds2 = digitalSum(digitalSum(c) * digitalSum(d));
    dsStep = `DS: (${digitalSum(a)}×${digitalSum(b)}) + (${digitalSum(c)}×${digitalSum(d)}) = ${ds1} + ${ds2} → DS ${digitalSum(ans)}`;
  } else if (opMode === 'sub') {
    const a = randInt(difficulty === 'mains' ? 450 : 320, difficulty === 'mains' ? 920 : 680);
    const b = randInt(21, difficulty === 'mains' ? 49 : 38);
    const c = randInt(120, 290);
    const d = randInt(11, 24);
    ans = a * b - c * d;
    if (ans <= 100) return genEliminationQuestion(difficulty);
    expr = `${a} × ${b} − ${c} × ${d} = ?`;
    const u1 = (a % 10) * (b % 10) % 10;
    const u2 = (c % 10) * (d % 10) % 10;
    uStep = `${u1} − ${u2} (borrow 10 if needed) → ends in ${((u1 - u2) % 10 + 10) % 10}`;
    const ds1 = digitalSum(digitalSum(a) * digitalSum(b));
    const ds2 = digitalSum(digitalSum(c) * digitalSum(d));
    const rawDs = ds1 - ds2;
    dsStep = `DS: ${ds1} − ${ds2} = ${rawDs}${rawDs <= 0 ? ' (+9)' : ''} → DS ${digitalSum(ans)}`;
  } else {
    const a = randInt(difficulty === 'mains' ? 42 : 24, difficulty === 'mains' ? 89 : 59);
    const b = randInt(difficulty === 'mains' ? 23 : 14, difficulty === 'mains' ? 57 : 39);
    const c = randInt(11, 29);
    const d = randInt(11, 25);
    ans = a * a + b * b - c * d;
    if (ans <= 100) return genEliminationQuestion(difficulty);
    expr = `${a}² + ${b}² − ${c} × ${d} = ?`;
    const u1 = ((a % 10) * (a % 10)) % 10;
    const u2 = ((b % 10) * (b % 10)) % 10;
    const u3 = ((c % 10) * (d % 10)) % 10;
    uStep = `${u1} + ${u2} − ${u3} → ends in ${((u1 + u2 - u3) % 10 + 10) % 10}`;
    const ds1 = digitalSum((digitalSum(a) ** 2));
    const ds2 = digitalSum((digitalSum(b) ** 2));
    const ds3 = digitalSum(digitalSum(c) * digitalSum(d));
    dsStep = `DS: ${ds1} + ${ds2} − ${ds3} → DS ${digitalSum(ans)}`;
  }

  const ansUnit = ((ans % 10) + 10) % 10;
  const ansDS = digitalSum(ans);

  // Build 4 smart distractors:
  // 2 share SAME Unit Digit (different Digital Sum — forces Digital Sum tie-breaker!)
  // 2 have DIFFERENT Unit Digit (eliminated immediately by Unit Digit!)
  const distractors = [];
  const usedVals = new Set([ans]);

  const sameUnitOffsets = shuffle([10, -10, 20, -20, 30, -30, 40, -40, 50, -50, 100, -100, 110, -110]);
  for (const off of sameUnitOffsets) {
    if (distractors.length >= 2) break;
    const c = ans + off;
    if (c > 0 && !usedVals.has(c) && (c % 10) === ansUnit && digitalSum(c) !== ansDS) {
      usedVals.add(c);
      distractors.push(c);
    }
  }

  const diffUnitOffsets = shuffle([2, -2, 3, -3, 4, -4, 6, -6, 12, -12, 14, -14, 18, -18, 22, -22]);
  for (const off of diffUnitOffsets) {
    if (distractors.length >= 4) break;
    const c = ans + off;
    if (c > 0 && !usedVals.has(c) && (c % 10) !== ansUnit) {
      usedVals.add(c);
      distractors.push(c);
    }
  }

  // Safety fallback to ensure strictly 5 options and unique (unit, DS) signature for answer
  let fallback = 11;
  while (distractors.length < 4) {
    const c = ans + fallback;
    if (!usedVals.has(c) && !((c % 10) === ansUnit && digitalSum(c) === ansDS)) {
      usedVals.add(c);
      distractors.push(c);
    }
    fallback += 1;
  }

  const rawOptions = shuffle([
    { value: ans, isCorrect: true },
    ...distractors.map(v => ({ value: v, isCorrect: false }))
  ]);

  return {
    moduleId: 'elimination',
    difficulty,
    prompt: expr,
    tag: 'Unit + DS',
    hints: [
      `Do NOT multiply the full numbers! Check the Unit Digit (last digit) first.`,
      `Unit digit check: ${uStep}. Eliminate every option not ending in ${ansUnit}.`,
      `Two options still end in ${ansUnit}! Now check Digital Sum (mod 9): target DS is ${ansDS}.`
    ],
    shortcutSteps: [
      `Step 1 (Unit Digit): ${uStep}. Only options ending in ${ansUnit} survive.`,
      `Step 2 (Digital Sum): ${dsStep}.`,
      `Match BOTH (ends in ${ansUnit}, DS = ${ansDS}) → ${fmtNum(ans)} is the ONLY survivor!`
    ],
    visualBoxes: [
      { label: 'Unit Digit', value: `Ends in ${ansUnit}`, tone: 'amber' },
      { op: '→' },
      { label: 'Digital Sum', value: `DS = ${ansDS}`, tone: 'violet' },
      { op: '→' },
      { label: 'Unique Match', value: fmtNum(ans), tone: 'emerald' }
    ],
    options: rawOptions.map((o, i) => ({
      key: ['A', 'B', 'C', 'D', 'E'][i],
      label: fmtNum(o.value),
      value: o.value
    })),
    correctKey: ['A', 'B', 'C', 'D', 'E'][rawOptions.findIndex(o => o.isCorrect)],
    answerDisplay: `${fmtNum(ans)} (Unit: ${ansUnit}, DS: ${ansDS})`
  };
}

// ==================== MODULE 4: HEAVY DI DIVISION & RATIO ESTIMATION ====================
function genDivisionQuestion(difficulty) {
  const isPctRatio = difficulty === 'mains' && Math.random() > 0.4;

  if (isPctRatio) {
    const den = randInt(1250, 4850);
    const pct = randInt(28, 86);
    const num = Math.round((den * pct) / 100 + randInt(-25, 25));
    const ans = (num / den) * 100;
    const half = Math.round(den / 2);
    const diff = num - half;
    const tenPct = (den * 0.1).toFixed(0);
    const { options, correctKey } = makeNumericOptions(
      Math.round(ans * 10) / 10,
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
        `Gap from 50% is ${diff >= 0 ? '+' : ''}${diff}. Recall 10% of ${den} ≈ ${tenPct}.`,
        `Estimate how many 10% and 1% chunks equal ${Math.abs(diff)}, then add/subtract from 50%.`
      ],
      shortcutSteps: [
        `Find 50% of ${den} = ${half}.`,
        `Difference: ${num} − ${half} = ${diff >= 0 ? '+' : ''}${diff}.`,
        `10% = ${tenPct}, 1% = ${(den * 0.01).toFixed(1)} → ratio shift ≈ ${(ans - 50).toFixed(1)}%.`,
        `Answer: 50% ${ans >= 50 ? '+' : '−'} ${Math.abs(ans - 50).toFixed(1)}% ≈ ${ans.toFixed(1)}%.`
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

  const den = randInt(difficulty === 'mains' ? 310 : 41, difficulty === 'mains' ? 890 : 650);
  const qInt = randInt(4, 9);
  const rem = randInt(-Math.round(den * 0.35), Math.round(den * 0.45));
  const num = den * qInt + rem;
  const ans = num / den;
  const roundedAns = Math.round(ans * 100) / 100;
  const gap = difficulty === 'mains' ? 0.24 : 0.32;

  const { options, correctKey } = makeNumericOptions(
    roundedAns,
    [gap, -gap, gap * 2, -gap * 2, gap * 3, -gap * 3],
    (v) => v.toFixed(2)
  );

  const mult = den * qInt;
  const diff = num - mult;
  const diffPct = ((diff / den) * 100).toFixed(0);

  return {
    moduleId: 'division',
    difficulty,
    prompt: `${num} ÷ ${den} ≈ ?`,
    tag: 'Base Shift',
    hints: [
      `Find the closest whole multiple of ${den} near ${num}. Try ${den} × ${qInt}.`,
      `${den} × ${qInt} = ${mult}. Difference = ${diff >= 0 ? '+' : ''}${diff}.`,
      `10% of ${den} = ${(den * 0.1).toFixed(1)} → ${diff} is roughly ${diffPct}% (${(diff / den).toFixed(2)}).`
    ],
    shortcutSteps: [
      `Anchor multiple: ${den} × ${qInt} = ${mult}.`,
      `Remainder: ${num} − ${mult} = ${diff >= 0 ? '+' : ''}${diff}.`,
      `Remainder / Denominator: ${diff} ÷ ${den} ≈ ${(diff / den).toFixed(2)}.`,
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

// ==================== MODULE 5: MULTI-STEP BODMAS & MIXED FRACTIONS ====================
function formatMixed(whole, num, den) {
  if (num === 0) return String(whole);
  const g = gcd(num, den);
  const rn = num / g;
  const rd = den / g;
  const sup = (x) => String(x).split('').map(c => ({ '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' }[c] || c)).join('');
  const sub = (x) => String(x).split('').map(c => ({ '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉' }[c] || c)).join('');
  return `${whole}${sup(rn)}/${sub(rd)}`;
}

function genBodmasQuestion(difficulty) {
  const mode = Math.random() > 0.48 ? 'mixed' : 'squares';

  if (mode === 'mixed') {
    const denPool = difficulty === 'mains' ? [12, 16, 20] : [6, 8, 12];
    const lcm = pick(denPool);
    const makeFrac = () => {
      const n = randInt(1, lcm - 1);
      const g = gcd(n, lcm);
      return { num: n / g, den: lcm / g, scaled: n };
    };
    const w1 = randInt(difficulty === 'mains' ? 8 : 4, difficulty === 'mains' ? 19 : 12);
    const w2 = randInt(3, 12);
    const w3 = randInt(2, Math.max(2, w1 + w2 - 4));
    const f1 = makeFrac();
    const f2 = makeFrac();
    const f3 = makeFrac();

    const totalScaled = (w1 + w2 - w3) * lcm + (f1.scaled + f2.scaled - f3.scaled);
    if (totalScaled <= lcm) return genBodmasQuestion(difficulty);

    const wSum = w1 + w2 - w3;
    const fScaledSum = f1.scaled + f2.scaled - f3.scaled;
    let ansW = Math.floor(totalScaled / lcm);
    let ansN = totalScaled % lcm;

    const toMixedLabel = (scaled) => {
      const ww = Math.floor(scaled / lcm);
      const nn = scaled % lcm;
      return formatMixed(ww, nn, lcm);
    };

    const optOffsets = shuffle([1, -1, 2, -2, lcm, -lcm, lcm + 1, -lcm + 1, 3, -3]);
    const used = new Set([toMixedLabel(totalScaled)]);
    const rawOpts = [{ value: totalScaled, label: toMixedLabel(totalScaled), isCorrect: true }];
    for (const off of optOffsets) {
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

    return {
      moduleId: 'bodmas',
      difficulty,
      prompt: `${formatMixed(w1, f1.num, f1.den)} + ${formatMixed(w2, f2.num, f2.den)} − ${formatMixed(w3, f3.num, f3.den)} = ?`,
      tag: 'Mixed Frac',
      hints: [
        `Do NOT convert to improper fractions! Combine wholes first: ${w1} + ${w2} − ${w3}.`,
        `Wholes = ${wSum}. Now combine fractions using common denominator ${lcm}.`,
        `Fraction numerator sum = ${f1.scaled} + ${f2.scaled} − ${f3.scaled} = ${fScaledSum}/${lcm}. ${fScaledSum < 0 ? 'Borrow 1 from wholes!' : fScaledSum >= lcm ? 'Carry extra whole!' : 'Combine directly!'}`
      ],
      shortcutSteps: [
        `Separate Wholes: ${w1} + ${w2} − ${w3} = ${wSum}.`,
        `Separate Fractions (LCM ${lcm}): (${f1.scaled} + ${f2.scaled} − ${f3.scaled}) / ${lcm} = ${fScaledSum}/${lcm}.`,
        fScaledSum < 0
          ? `Negative fraction! Borrow 1 from ${wSum} → ${toMixedLabel(totalScaled)}.`
          : `Combine cleanly → ${toMixedLabel(totalScaled)}.`
      ],
      visualBoxes: [
        { label: 'Wholes', value: String(wSum), tone: 'indigo' },
        { op: fScaledSum >= 0 ? '+' : '−' },
        { label: `Frac (/${lcm})`, value: `${Math.abs(fScaledSum)}/${lcm}`, tone: 'amber' },
        { op: '=' },
        { label: 'Answer', value: formatMixed(ansW, ansN, lcm), tone: 'emerald' }
      ],
      options: shuffled.map((o, i) => ({ key: ['A', 'B', 'C', 'D', 'E'][i], label: o.label, value: o.value })),
      correctKey: ['A', 'B', 'C', 'D', 'E'][shuffled.findIndex(o => o.isCorrect)],
      answerDisplay: formatMixed(ansW, ansN, lcm)
    };
  }

  // Squares (a² - b²) + % + square root
  const pairs = difficulty === 'mains'
    ? [[33, 17], [36, 14], [38, 12], [41, 19], [44, 16], [29, 21], [34, 26]]
    : [[23, 17], [26, 14], [27, 13], [28, 12], [31, 19], [24, 16]];
  const [a, b] = pick(pairs);
  const sqDiff = (a - b) * (a + b);
  const pctList = [{ pct: '25%', num: 1, den: 4 }, { pct: '37.5%', num: 3, den: 8 }, { pct: '20%', num: 1, den: 5 }];
  const pf = pick(pctList);
  const k = randInt(25, 80);
  const base = pf.den * k;
  const pctVal = pf.num * k;
  const root = pick([12, 15, 16, 18, 21, 24, 25, 27]);
  const ans = sqDiff + pctVal - root;

  const { options, correctKey } = makeNumericOptions(
    ans,
    [-10, 10, -20, 20, -15, 15, -25, 25, -5, 5],
    fmtNum
  );

  return {
    moduleId: 'bodmas',
    difficulty,
    prompt: `${a}² − ${b}² + ${pf.pct} of ${base} − √${root * root} = ?`,
    tag: 'BODMAS',
    hints: [
      `Spot a² − b²! Use (${a} − ${b})(${a} + ${b}) instead of squaring both.`,
      `(${a - b}) × (${a + b}) = ${sqDiff}. Now evaluate ${pf.pct} (${pf.num}/${pf.den}) of ${base}.`,
      `${pf.pct} of ${base} = ${pctVal}, and √${root * root} = ${root}. Combine!`
    ],
    shortcutSteps: [
      `a² − b² trick: (${a}−${b})(${a}+${b}) = ${a - b} × ${a + b} = ${sqDiff}.`,
      `Percentage: (${pf.num}/${pf.den}) × ${base} = ${pctVal}.`,
      `Root: √${root * root} = ${root}.`,
      `Total: ${sqDiff} + ${pctVal} − ${root} = ${fmtNum(ans)}.`
    ],
    visualBoxes: [
      { label: `${a}² − ${b}²`, value: String(sqDiff), tone: 'violet' },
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

export function generateQuestion(moduleId, difficulty = 'prelims') {
  switch (moduleId) {
    case 'percent': return genPercentQuestion(difficulty);
    case 'approx': return genApproxQuestion(difficulty);
    case 'elimination': return genEliminationQuestion(difficulty);
    case 'division': return genDivisionQuestion(difficulty);
    case 'bodmas': return genBodmasQuestion(difficulty);
    default: return genPercentQuestion(difficulty);
  }
}

export function generateQuestionSet(moduleId, count = 5, difficulty = 'prelims') {
  const results = [];
  const seen = new Set();
  let tries = 0;
  while (results.length < count && tries < count * 8) {
    tries += 1;
    const q = generateQuestion(moduleId, difficulty);
    if (!seen.has(q.prompt)) {
      seen.add(q.prompt);
      results.push({ ...q, id: `q_${moduleId}_${Date.now()}_${results.length}` });
    }
  }
  while (results.length < count) {
    const q = generateQuestion(moduleId, difficulty);
    results.push({ ...q, id: `q_${moduleId}_${Date.now()}_${results.length}` });
  }
  return results;
}
