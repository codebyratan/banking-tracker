// Rich curriculum data for Stage 1 (Visual Notes), Stage 2 (Worked Examples), and F↔% Cheat Drawer

export const MODULES = [
  {
    id: 'percent',
    shortName: 'Percentage Split',
    name: 'Smart Percentage Splitting & Flipping',
    badge: 'Module 01',
    accent: 'indigo',
    targetSecPrelims: 12,
    targetSecMains: 20,
    subtitle: 'Solve 48% of 850 or 64% of 250 in 5 seconds without pen-paper multiplication.'
  },
  {
    id: 'approx',
    shortName: 'Approximation',
    name: 'Big Number Approximation',
    badge: 'Module 02',
    accent: 'sky',
    targetSecPrelims: 14,
    targetSecMains: 22,
    subtitle: 'Round messy decimals into friendly mental anchors without drifting past the right option.'
  },
  {
    id: 'elimination',
    shortName: 'Unit & Digital Sum',
    name: 'Unit Digit & Digital Sum (Option Elimination)',
    badge: 'Module 03',
    accent: 'amber',
    targetSecPrelims: 10,
    targetSecMains: 18,
    subtitle: 'Kill 4 out of 5 options on huge integer equations using mod 10 and mod 9 checks.'
  },
  {
    id: 'division',
    shortName: 'DI Division',
    name: 'Heavy DI Division & Ratio Estimation',
    badge: 'Module 04',
    accent: 'violet',
    targetSecPrelims: 15,
    targetSecMains: 24,
    subtitle: 'Estimate 4280 ÷ 612 or 384 ÷ 47 rapidly using denominator multiples and base shifting.'
  },
  {
    id: 'bodmas',
    shortName: 'BODMAS & Fractions',
    name: 'Multi-Step BODMAS & Mixed Fractions',
    badge: 'Module 05',
    accent: 'emerald',
    targetSecPrelims: 16,
    targetSecMains: 25,
    subtitle: 'Separate wholes & fractions cleanly, and fuse squares, roots & percentages effortlessly.'
  }
];

export const NOTES_DATA = {
  percent: {
    trigger: 'Use whenever you see ugly percentages near 50%, 25%, 100%, 75%, OR when the Base Number is a clean factor like 250, 500, 125, 200, 50, 800.',
    trap: 'Never forget the sign when splitting near a round number (48% = 50% − 2%, NOT +2%). When flipping X% of Y → Y% of X, remember decimals move cleanly (e.g., 64% of 250 = 250% of 64 = 2.5 × 64 = 160).',
    patterns: [
      {
        title: 'Pattern A: Anchor Split (Near 50% / 100% / 25%)',
        equation: '48% of 850',
        boxes: [
          { label: 'Anchor 50%', value: '425', tone: 'indigo' },
          { op: '−' },
          { label: 'Adjust 2%', value: '17', tone: 'rose' },
          { op: '=' },
          { label: 'Answer', value: '408', tone: 'emerald' }
        ],
        tip: '1% of 850 = 8.5 → 2% = 17. Subtracting 17 from 425 takes 2 seconds!'
      },
      {
        title: 'Pattern B: The Flip Trick (X% of Y = Y% of X)',
        equation: '64% of 250',
        boxes: [
          { label: 'Flip It', value: '250% of 64', tone: 'amber' },
          { op: '→' },
          { label: '2.5 × 64', value: '128 + 32', tone: 'sky' },
          { op: '=' },
          { label: 'Answer', value: '160', tone: 'emerald' }
        ],
        tip: '100% of 64 = 64, 200% = 128, 50% = 32 → total 160. Zero multiplication!'
      },
      {
        title: 'Pattern C: Fraction Conversion (Instant Quarters & Eighths)',
        equation: '37.5% of 480',
        boxes: [
          { label: '37.5% =', value: '3 / 8', tone: 'violet' },
          { op: '→' },
          { label: '480 ÷ 8', value: '60', tone: 'sky' },
          { op: '× 3' },
          { label: 'Answer', value: '180', tone: 'emerald' }
        ],
        tip: 'Divide FIRST, multiply SECOND so numbers stay tiny in your head!'
      }
    ],
    whenNot: 'If both percentage AND base are awkward (like 47.89% of 839.7) and options are far apart, switch to Module 02 (Approximation) instead of exact splitting.'
  },

  approx: {
    trigger: 'Use whenever the prompt says "approximate value", options have generous gaps, and decimals hover near .9x / .0x / .49 / .51.',
    trap: 'Do NOT round every term UP at the same time — rounding errors stack up! Use **Compensatory Rounding**: if you round one multiplier slightly UP, round the other (or next term) slightly DOWN.',
    patterns: [
      {
        title: 'Pattern A: Dual-Anchor Rounding',
        equation: '47.89% of 839.7 + 19.12 × 14.9',
        boxes: [
          { label: '48% of 840', value: '403.2', tone: 'indigo' },
          { op: '+' },
          { label: '19 × 15', value: '285', tone: 'sky' },
          { op: '≈' },
          { label: 'Closest', value: '688', tone: 'emerald' }
        ],
        tip: '19.12 went down (−0.12), 14.9 went up (+0.10) — errors nearly cancel each other!'
      },
      {
        title: 'Pattern B: Nearest Perfect Square Root',
        equation: '√(1224.8) + 24.9% of 639.6',
        boxes: [
          { label: '√1225', value: '35', tone: 'violet' },
          { op: '+' },
          { label: '1/4 of 640', value: '160', tone: 'amber' },
          { op: '≈' },
          { label: 'Answer', value: '195', tone: 'emerald' }
        ],
        tip: 'Memorize squares up to 35 — 35² = 1225 jumps out instantly (3 × 4 = 12, stick 25!).'
      }
    ],
    whenNot: 'NEVER use rough rounding when options are super tight (e.g., 687, 688, 689, 690, 691). In tight options, calculate one extra decimal or check unit digit if exact.'
  },

  elimination: {
    trigger: 'Use on **EXACT** integer Simplification questions with addition, subtraction, multiplication, or squares — especially when options have different endings or sums.',
    trap: 'Digital Sum (mod 9) treats **9 and 0 identically**, misses **swapped digits** (e.g., 47 vs 74), and **fails in approximation**! Always pair Unit Digit (mod 10) FIRST, then Digital Sum (mod 9) ONLY on survivors.',
    patterns: [
      {
        title: 'Step 1: Unit Digit Filter (mod 10)',
        equation: '347 × 28 + 419 × 13',
        boxes: [
          { label: '7 × 8 = 56', value: 'Ends in 6', tone: 'amber' },
          { op: '+' },
          { label: '9 × 3 = 27', value: 'Ends in 7', tone: 'sky' },
          { op: '→' },
          { label: '6 + 7 = 13', value: 'Ends in 3', tone: 'emerald' }
        ],
        tip: 'Kill every option that does NOT end in 3 in under 2 seconds!'
      },
      {
        title: 'Step 2: Digital Sum Tie-Breaker (mod 9)',
        equation: 'DS(347×28 + 419×13)',
        boxes: [
          { label: 'DS: 5 × 1', value: '5', tone: 'violet' },
          { op: '+' },
          { label: 'DS: 5 × 4 = 20', value: '2', tone: 'indigo' },
          { op: '→' },
          { label: 'Total DS', value: '7', tone: 'emerald' }
        ],
        tip: 'Drop 9s as you add digits (419 → 4+1+9 = 5). Only check options that survived Unit Digit!'
      },
      {
        title: 'Subtraction Rule for Digital Sum',
        equation: 'If DS turns negative (e.g., 2 − 6 = −4)',
        boxes: [
          { label: 'Negative DS', value: '−4', tone: 'rose' },
          { op: '+ 9' },
          { label: 'Normalized', value: '+5', tone: 'emerald' }
        ],
        tip: 'Always add 9 to bring a negative digital sum back into 1–9.'
      }
    ],
    whenNot: 'NEVER apply Digital Sum to **Approximation** questions, **Division** (unless denominator is coprime to 9 and exact!), or **Decimal rounding**.'
  },

  division: {
    trigger: 'Use in Data Interpretation (DI) bar/pie/table questions asking for averages, growth rates, or ratios like 4280 ÷ 612 or 384 ÷ 47.',
    trap: 'Do NOT jump straight into long division. Rounding the denominator down slightly INCREASES the quotient; rounding it UP slightly DECREASES it — adjust in the right direction!',
    patterns: [
      {
        title: 'Pattern A: Nearest Multiple Anchor',
        equation: '4280 ÷ 612',
        boxes: [
          { label: '612 × 7', value: '4284', tone: 'indigo' },
          { op: 'vs' },
          { label: 'Actual', value: '4280 (−4)', tone: 'amber' },
          { op: '→' },
          { label: 'Answer', value: '≈ 6.99', tone: 'emerald' }
        ],
        tip: '4 is less than 1% of 612 (~0.0065). So 7 − 0.0065 ≈ 6.99!'
      },
      {
        title: 'Pattern B: Base Shifting (Adjust Both Numerator & Denominator)',
        equation: '384 ÷ 47',
        boxes: [
          { label: '47 × 8', value: '376', tone: 'violet' },
          { op: 'rem' },
          { label: '8 ÷ 47', value: '≈ 0.17', tone: 'sky' },
          { op: '→' },
          { label: 'Answer', value: '≈ 8.17', tone: 'emerald' }
        ],
        tip: '10% of 47 = 4.7, 20% = 9.4 → remainder 8 is just under 20% (~0.17)!'
      }
    ],
    whenNot: 'If two options differ by less than 0.02 (rare in banking DI), compute the remainder to 2 digits carefully using 10% and 1% of the denominator.'
  },

  bodmas: {
    trigger: 'Use whenever an equation mixes whole + fraction parts (4⅔ + 5⅙ − 2½) OR combines squares, roots, and percentages in one line.',
    trap: 'NEVER convert large mixed fractions (like 14¾ + 21⅙) into improper fractions like 59/4! Always split **Wholes** and **Fractions** separately, and check negative fraction borrowing.',
    patterns: [
      {
        title: 'Pattern A: Separate Wholes & Fractions',
        equation: '7⅔ + 5⅙ − 3½',
        boxes: [
          { label: 'Wholes', value: '7 + 5 − 3 = 9', tone: 'indigo' },
          { op: '+' },
          { label: 'Fractions', value: '(4+1−3)/6 = ⅓', tone: 'amber' },
          { op: '=' },
          { label: 'Answer', value: '9⅓', tone: 'emerald' }
        ],
        tip: 'Zero giant numerators! If the fraction sum is negative (e.g., −⅓), borrow 1 from wholes: 9 − ⅓ = 8⅔.'
      },
      {
        title: 'Pattern B: Algebraic Squares Shortcut (a² − b²)',
        equation: '31² − 19² + 25% of 440',
        boxes: [
          { label: '(31−19)(31+19)', value: '12 × 50 = 600', tone: 'violet' },
          { op: '+' },
          { label: '1/4 of 440', value: '110', tone: 'sky' },
          { op: '=' },
          { label: 'Answer', value: '710', tone: 'emerald' }
        ],
        tip: 'Whenever you see a² − b² with sum or diff ending in 0/5, use (a−b)(a+b) instantly!'
      }
    ],
    whenNot: 'Be careful with **division** of mixed fractions — you MUST convert to improper fractions for × and ÷. Separate Wholes & Fractions ONLY for + and −.'
  }
};

export const WORKED_EXAMPLES = {
  percent: [
    {
      title: 'Example 1 (SBI PO Pre): Anchor Split below 50%',
      equation: '48% of 850 + 12% of 250 = ?',
      answer: '438',
      steps: [
        'Look at 48% of 850 first: spot 48% as (50% − 2%).',
        '50% of 850 = 425. 1% = 8.5, so 2% = 17. Therefore 48% of 850 = 425 − 17 = 408.',
        'Now flip the second term: 12% of 250 = 250% of 12 (or 2.5 × 12) = 24 + 6 = 30.',
        'Combine both cleanly: 408 + 30 = 438.'
      ]
    },
    {
      title: 'Example 2 (IBPS PO Pre): Flipping + Quarter Shortcut',
      equation: '64% of 250 + 37.5% of 560 = ?',
      answer: '370',
      steps: [
        'Spot 250 in the first term — immediately flip: 64% of 250 = 250% of 64.',
        '200% of 64 = 128, 50% of 64 = 32 → 128 + 32 = 160.',
        'Spot 37.5% = 3/8. Divide 560 by 8 first → 70. Multiply by 3 → 210.',
        'Add mentally: 160 + 210 = 370.'
      ]
    },
    {
      title: 'Example 3 (Mains): Above 100% + Subtraction',
      equation: '112.5% of 480 − 88% of 250 = ?',
      answer: '320',
      steps: [
        'Split 112.5% as 100% + 12.5% (1 + 1/8). 100% of 480 = 480; 1/8 of 480 = 60 → total 540.',
        'Flip the second term: 88% of 250 = 250% of 88 = 2 × 88 + 44 = 176 + 44 = 220.',
        'Final subtraction: 540 − 220 = 320.'
      ]
    }
  ],

  approx: [
    {
      title: 'Example 1 (SBI PO Pre): Compensatory Rounding',
      equation: '47.89% of 839.7 + 19.12 × 14.9 ≈ ?',
      answer: '≈ 688',
      steps: [
        'Ignore tiny decimals first: 47.89% → 48% (up 0.11), 839.7 → 840 (up 0.3).',
        'Split 48% of 840 as 50% − 2% = 420 − 16.8 = 403.2 (keep ~403).',
        'For 19.12 × 14.9: round to 19 × 15. Think (20 − 1) × 15 = 300 − 15 = 285.',
        'Add both: 403 + 285 = 688. Pick the option closest to 688!'
      ]
    },
    {
      title: 'Example 2 (IBPS PO Pre): Fraction % + Root',
      equation: '62.42% of 799.8 + √(1023.7) − 11.98 × 9.05 ≈ ?',
      answer: '≈ 424',
      steps: [
        'Spot 62.42% ≈ 62.5% = 5/8, and 799.8 ≈ 800 → (5/8) × 800 = 500.',
        'Spot nearest square to 1024: 32² = 1024 → √1023.7 ≈ 32.',
        'Round 11.98 × 9.05 → 12 × 9 = 108.',
        'Combine cleanly: 500 + 32 − 108 = 532 − 108 = 424.'
      ]
    },
    {
      title: 'Example 3 (Mains): Division + Square Combo',
      equation: '23.96² − 34.89% of 599.7 + 419.8 ÷ 14.03 ≈ ?',
      answer: '≈ 396',
      steps: [
        'Round first: 24² − 35% of 600 + 420 ÷ 14.',
        'Recall 24² = 576. 35% of 600 = 35 × 6 = 210. 420 ÷ 14 = 30.',
        'Compute left-to-right: 576 − 210 = 366 → 366 + 30 = 396.'
      ]
    }
  ],

  elimination: [
    {
      title: 'Example 1 (SBI PO Pre): Double Multiplication Kill',
      equation: '347 × 28 + 419 × 13 = ? (Options end: 3, 7, 3, 9, 1)',
      answer: '15,163 (End 3, DS 7)',
      steps: [
        'Step 1 — Unit digit ONLY: (7 × 8) + (9 × 3) → 56 + 27 → 6 + 7 = 13 → MUST end in 3! (Eliminates 3 options immediately.)',
        'Step 2 — Digital Sum on surviving 2 options: DS(347) = 3+4+7 = 14 → 5; DS(28) = 2+8 = 10 → 1. Product = 5 × 1 = 5.',
        'DS(419) = 4+1+9 → 5 (drop the 9!); DS(13) = 4. Product = 5 × 4 = 20 → 2.',
        'Total DS = 5 + 2 = 7. Check which ending-in-3 option has DS = 7: 1+5+1+6+3 = 16 → 7 ✅!'
      ]
    },
    {
      title: 'Example 2 (IBPS PO Pre): Negative Digital Sum Trap',
      equation: '854 × 16 − 239 × 24 = ? (Exact)',
      answer: '7,928 (End 8, DS 8)',
      steps: [
        'Unit digit: (4 × 6) − (9 × 4) → 24 − 36 → ends in 4 − 6 = −2 → borrow 10 → ends in 8!',
        'Digital Sum: DS(854)=8, DS(16)=7 → 56 → DS=2.',
        'DS(239)=5 (drop 9), DS(24)=6 → 30 → DS=3.',
        'Subtract: 2 − 3 = −1. Add 9 to normalize → DS = 8! Match the option ending in 8 with DS = 8 (7+9+2+8=26 → 8).'
      ]
    },
    {
      title: 'Example 3 (Mains): Squares + Addition',
      equation: '67² + 34² − 19 × 42 = ? (Exact)',
      answer: '4,847 (End 7, DS 5)',
      steps: [
        'Unit digit: 7²(=9) + 4²(=6) − (9×2=8) → 9 + 6 − 8 = 7 → ends in 7!',
        'Digital Sum: DS(67)=4 → 4²=16 → 7. DS(34)=7 → 7²=49 → 4.',
        'DS(19)=1, DS(42)=6 → 1×6 = 6.',
        'Total DS = 7 + 4 − 6 = 5. Pick the survivor with DS = 5 (4+8+4+7 = 23 → 5).'
      ]
    }
  ],

  division: [
    {
      title: 'Example 1 (DI Classic): Just Under a Clean Multiple',
      equation: '4280 ÷ 612 ≈ ?',
      answer: '≈ 6.99',
      steps: [
        'Ask: how many times does 600 go into 4280? Roughly 7 times.',
        'Multiply exact denominator: 612 × 7 = 4284.',
        'Compare: 4280 is only 4 BELOW 4284 (less than 1% of 612, since 1% of 612 = 6.12).',
        'So quotient = 7 − (4/612) ≈ 7 − 0.0065 ≈ 6.99!'
      ]
    },
    {
      title: 'Example 2 (DI Table): Remainder Percent Trick',
      equation: '384 ÷ 47 ≈ ?',
      answer: '≈ 8.17',
      steps: [
        'Nearest multiple of 47 below 384: try 47 × 8 = (40×8)+(7×8) = 320 + 56 = 376.',
        'Remainder = 384 − 376 = 8.',
        'Convert 8 ÷ 47 into decimal: 10% of 47 = 4.7; 20% = 9.4. So 8 is roughly 17% (0.17)!',
        'Answer: 8 + 0.17 = 8.17.'
      ]
    },
    {
      title: 'Example 3 (Mains DI): Percentage Ratio',
      equation: '(2480 ÷ 3650) × 100 ≈ ?',
      answer: '≈ 67.9%',
      steps: [
        'Find 50% of 3650 = 1825. Gap to 2480 = 2480 − 1825 = 655.',
        'Find 10% of 3650 = 365 → 20% = 730.',
        '655 is 75 less than 730, and 1% = 36.5 → 75 is ≈ 2%. So 20% − 2% = 18%.',
        'Add: 50% + 18% = 68% (exact ≈ 67.95%).'
      ]
    }
  ],

  bodmas: [
    {
      title: 'Example 1 (SBI PO Pre): Mixed Fraction Separation',
      equation: '14⅔ + 9⅙ − 6½ = ?',
      answer: '17⅓',
      steps: [
        'Ignore improper fractions! First combine WHOLES: 14 + 9 − 6 = 17.',
        'Now combine FRACTIONS with LCM = 6: 4/6 + 1/6 − 3/6 = 2/6 = 1/3.',
        'Since fraction is positive, just glue them together: 17⅓!'
      ]
    },
    {
      title: 'Example 2 (Borrowing Trap): Negative Fraction Part',
      equation: '12¼ + 5⅙ − 8⅚ = ?',
      answer: '8⁷⁄₁₂',
      steps: [
        'Wholes first: 12 + 5 − 8 = 9.',
        'Fractions (LCM 12): 3/12 + 2/12 − 10/12 = −5/12 (NEGATIVE!).',
        'Borrow 1 from 9 → 8 + (1 − 5/12) = 8 + 7/12 = 8⁷⁄₁₂.'
      ]
    },
    {
      title: 'Example 3 (Mains): Squares Difference + Percentage',
      equation: '33² − 17² + 37.5% of 480 − √625 = ?',
      answer: '955',
      steps: [
        'Spot a² − b²! (33 − 17)(33 + 17) = 16 × 50 = 800.',
        'Convert 37.5% = 3/8 → (3/8) × 480 = 3 × 60 = 180.',
        'Recall √625 = 25.',
        'Combine: 800 + 180 − 25 = 980 − 25 = 955.'
      ]
    }
  ]
};

export const CHEAT_DRAWER_DATA = {
  fractions: [
    ['1/2', '50%'], ['1/3', '33.33%'], ['2/3', '66.66%'],
    ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%'],
    ['1/6', '16.66%'], ['5/6', '83.33%'], ['1/7', '14.28%'],
    ['1/8', '12.5%'], ['3/8', '37.5%'], ['5/8', '62.5%'],
    ['7/8', '87.5%'], ['1/9', '11.11%'], ['1/11', '9.09%'],
    ['1/12', '8.33%'], ['1/15', '6.66%'], ['1/16', '6.25%']
  ],
  squares: [
    [11, 121], [12, 144], [13, 169], [14, 196], [15, 225],
    [16, 256], [17, 289], [18, 324], [19, 361], [21, 441],
    [22, 484], [23, 529], [24, 576], [25, 625], [26, 676],
    [27, 729], [28, 784], [29, 841], [31, 961], [32, 1024],
    [33, 1089], [34, 1156], [35, 1225]
  ],
  cubes: [
    [2, 8], [3, 27], [4, 64], [5, 125], [6, 216],
    [7, 343], [8, 512], [9, 729], [11, 1331], [12, 1728],
    [13, 2197], [14, 2744], [15, 3375]
  ]
};
