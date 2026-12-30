// Curriculum data for Quant Mind-Math Mastery
// Streamlined for: Trick Cards + Interactive Concept Teaching + Cheat Drawer (F↔%, Squares 11–50, Cubes 2–30, Tables 11–30, Magic & Friendly)
// Strict limits respected in ALL examples: × max 3×2 (NO 3×3), +/− max 4-digit, Squares ≤ 50², Cubes ≤ 30³, Tables 11–30

export const MODULES = [
  {
    id: 'percent',
    shortName: 'Percentage Split',
    name: 'Smart Percentage Splitting & Flipping',
    badge: 'Module 01',
    accent: 'indigo',
    subtitle: 'Anchor split, Flip trick, Fraction swap & 1/7 cyclic rule for instant Pre + Mains % math.'
  },
  {
    id: 'approx',
    shortName: 'Approximation',
    name: 'Big Number Approximation',
    badge: 'Module 02',
    accent: 'sky',
    subtitle: 'Compensatory rounding, Error ÷ 2g square roots (≤50²), cube roots (≤30³) & clean chains.'
  },
  {
    id: 'elimination',
    shortName: 'Last Digit & DS',
    name: 'Last Digit, Digit Sum & 11-Check (Option Killer)',
    badge: 'Module 03',
    accent: 'amber',
    subtitle: 'Bina poora multiply kiye 5 options me se 4 galat options turant hatao — simple step-by-step!'
  },
  {
    id: 'division',
    shortName: 'DI Division',
    name: 'Heavy DI Division & Ratio Tricks',
    badge: 'Module 04',
    accent: 'violet',
    subtitle: 'Base shifting, ends-in-5 doubling, ÷25/75, halving, overshoot remainder & 1/7 cycle.'
  },
  {
    id: 'bodmas',
    shortName: 'BODMAS & Roots',
    name: 'Multi-Step BODMAS, Fractions & Powers',
    badge: 'Module 05',
    accent: 'emerald',
    subtitle: 'Wholes/fractions split, a²−b², squares 11²–50², cubes 2³–30³ & tables 11–30.'
  },
  {
    id: 'secrets',
    shortName: 'Magic & Book Secrets',
    name: 'Mental Math Secrets & Number Tricks',
    badge: 'Module 06',
    accent: 'rose',
    subtitle: 'Secrets of Mental Math (Benjamin) + 37, 11, 99/999, Friendly Products, Even Gap & Primes.'
  }
];

export const NOTES_DATA = {
  percent: {
    trigger: 'Spot percentages near 50%, 25%, 100%, 75%, clean bases like 250/500/750/1250, or standard fractions (⅛ = 12.5%, ⅐ = 14.2857%).',
    trap: 'Keep the sign right when splitting (48% = 50% − 2%, NOT +2%). Always **DIVIDE by the denominator FIRST**, multiply second so numbers stay small in your head.',
    patterns: [
      {
        title: 'Pattern A: Anchor Split (Near 50% / 100%)',
        equation: '48% of 850',
        boxes: [
          { label: 'Anchor 50%', value: '425', tone: 'indigo' },
          { op: '−' },
          { label: 'Adjust 2%', value: '17', tone: 'rose' },
          { op: '=' },
          { label: 'Answer', value: '408', tone: 'emerald' }
        ],
        tip: '1% of 850 = 8.5 → 2% = 17. Subtract 17 from 425 in 2 seconds!'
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
        tip: 'Works magically whenever the base is 250, 500, 750, 50, 200, or 1250!'
      },
      {
        title: 'Pattern C: Fraction Swap + 1/7 Cyclic Rule',
        equation: '37.5% of 480  |  57.14% of 448',
        boxes: [
          { label: '37.5% = 3/8', value: '60 × 3 = 180', tone: 'violet' },
          { op: '|' },
          { label: '4/7 = .571428', value: '64 × 4 = 256', tone: 'sky' }
        ],
        tip: 'For 1/7 = .142857, memorize the loop 1→4→2→8→5→7! 4/7 starts at 4×14 = 56 → .571428.'
      }
    ],
    whenNot: 'If both percentage AND base are awkward decimals (like 47.89% of 839.7) and options have gaps, use Module 02 (Approximation) instead of exact splitting.'
  },

  approx: {
    trigger: 'Use whenever the prompt asks for "approximate value" (≈), decimals sit near .9x / .0x / .49 / .51, and options are spaced comfortably.',
    trap: 'Do NOT round every multiplier UP — errors stack! Use **Compensatory Rounding** (one slightly UP, the next slightly DOWN) so errors cancel out.',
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
        tip: '19.12 went down (−0.12) while 14.9 went up (+0.10) — practically zero net error!'
      },
      {
        title: 'Pattern B: Square Root Estimation (Error ÷ 2g) [Benjamin Ch.5]',
        equation: '√1800  (nearest guess g = 42, 42² = 1764)',
        boxes: [
          { label: 'Error', value: '1800 − 1764 = +36', tone: 'amber' },
          { op: '÷ 2g' },
          { label: '36 ÷ 84', value: '≈ +0.43', tone: 'violet' },
          { op: '→' },
          { label: '√1800', value: '≈ 42.43', tone: 'emerald' }
        ],
        tip: 'Formula: √N ≈ g + (N − g²) ÷ (2g). Works even when N is NOT a perfect square!'
      },
      {
        title: 'Pattern C: 2-Sec Perfect Cube Root (≤30³)',
        equation: '∛12167  (drop last 3 digits → 12)',
        boxes: [
          { label: '2³=8 ≤ 12 < 27=3³', value: 'Tens = 2', tone: 'sky' },
          { op: '+' },
          { label: 'Ends in 7 ↔ 3', value: 'Unit = 3', tone: 'amber' },
          { op: '=' },
          { label: 'Answer', value: '23', tone: 'emerald' }
        ],
        tip: 'Only 2 pairs swap: 2↔8 and 3↔7! Every other unit digit (0,1,4,5,6,9) stays itself.'
      }
    ],
    whenNot: 'Never rough-round when options differ by only 1–2 (e.g., 687, 688, 689). Carry 1 extra decimal digit in tight options.'
  },

  elimination: {
    trigger: 'Use on **EXACT** integer questions (+, −, ×, squares ≤50², cubes ≤30³) with 5 options — bina poora calculation kiye 4 galat options cut ho jaate hain!',
    trap: 'Digit Sum **9 aur 0 ko same** maanta hai aur **ulta-pulta digits** (47 vs 74) nahi pakadta. Isliye hamesha **Step 1: Last Digit** pehle lagao, phir **Step 2: Digit Sum**. Agar phir bhi 2 options tie hon, tabhi **Step 3: 11-Check** lagao!',
    patterns: [
      {
        title: 'Step 1: Last Digit Check (sirf aakhri digit multiply/add karo)',
        equation: '347 × 28 + 419 × 13',
        boxes: [
          { label: '7 × 8 = 56', value: 'End 6', tone: 'amber' },
          { op: '+' },
          { label: '9 × 3 = 27', value: 'End 7', tone: 'sky' },
          { op: '→' },
          { label: '6 + 7 = 13', value: 'Ends in 3', tone: 'emerald' }
        ],
        tip: '2 second me jo options 3 par khatam nahi hote unko seedha cross out kar do!'
      },
      {
        title: 'Step 2: Digit Sum (saare digits jodo jab tak 1 digit na bache)',
        equation: '347(5)×28(1) + 419(5)×13(4)',
        boxes: [
          { label: '5 × 1', value: '5', tone: 'violet' },
          { op: '+' },
          { label: '5 × 4 = 20 → 2+0', value: '2', tone: 'indigo' },
          { op: '→' },
          { label: 'Target Sum', value: '7', tone: 'emerald' }
        ],
        tip: 'Shortcut: 9 dikhe to skip kar do (419 → 4+1 = 5). Subtraction me answer negative aaye (jaise −4) to +9 add karo → +5!'
      },
      {
        title: 'Step 3: 11-Check Backup (sirf tie-breaker ke liye!)',
        equation: '15,163  (right side se + − + − +)',
        boxes: [
          { label: '3 + 1 + 1', value: '5', tone: 'indigo' },
          { op: '−' },
          { label: '6 + 5', value: '11', tone: 'rose' },
          { op: '→' },
          { label: '−6 (+11 karo)', value: 'Remainder 5', tone: 'emerald' }
        ],
        tip: '11-Check ka matlab bas "11 se divide karne par kitna bacha". Digit Sum + 11-Check sath lagao to galat match ka chance sirf 1 in 99!'
      }
    ],
    whenNot: 'NEVER use Digit Sum or 11-Check on **Approximation**, **rounded decimals**, or **Division** questions.'
  },

  division: {
    trigger: 'Use in DI averages, ratios, growth %, or ugly fractions like 4280 ÷ 612, 890 ÷ 45, 1652 ÷ 36, or 491 ÷ 62.',
    trap: 'Rounding the denominator DOWN makes the quotient **HIGHER**; rounding it UP makes it **LOWER**. Always double-check direction before picking between close options!',
    patterns: [
      {
        title: 'Pattern A: Divisor Ends in 5 (Double Both & ÷10) [Benjamin Ch.4]',
        equation: '890 ÷ 45   |   475 ÷ 35',
        boxes: [
          { label: 'Double 890/45', value: '1780 ÷ 90', tone: 'amber' },
          { op: '→' },
          { label: '178 ÷ 9', value: '19 ⁷⁄₉ ≈ 19.78', tone: 'emerald' },
          { op: '|' },
          { label: '475/35 → 95/7', value: '13 ⁴⁄₇ ≈ 13.57', tone: 'sky' }
        ],
        tip: 'Dividing by 45, 35, 15, or 55? Double top & bottom first — a 1-digit divisor beats a 2-digit one every time!'
      },
      {
        title: 'Pattern B: Divisor Ends in 25 / 75 (×4 & ÷100)',
        equation: '31 ÷ 25   |   62 ÷ 75',
        boxes: [
          { label: '31 × 4', value: '124 ÷ 100 = 1.24', tone: 'indigo' },
          { op: '|' },
          { label: '62 × 4', value: '248 ÷ 300 ≈ 0.83', tone: 'violet' }
        ],
        tip: '25×4 = 100 and 75×4 = 300. Turns nasty decimals into effortless 1-step math!'
      },
      {
        title: 'Pattern C: Halving Even/Even + Overshoot Remainder [Benjamin Ch.4]',
        equation: '1652 ÷ 36   |   491 ÷ 62',
        boxes: [
          { label: '÷4 both', value: '413 ÷ 9 = 45.89', tone: 'sky' },
          { op: '|' },
          { label: '62 × 8 = 496', value: '5 high → 7 ⁵⁷⁄₆₂', tone: 'emerald' }
        ],
        tip: 'If a dividend is just BELOW a clean multiple (491 vs 496), overshoot and subtract the tiny gap!'
      },
      {
        title: 'Pattern D: Nearest Multiple Base Shift (DI Classic)',
        equation: '4280 ÷ 612',
        boxes: [
          { label: '612 × 7', value: '4284', tone: 'indigo' },
          { op: '−' },
          { label: 'Gap 4 / 612', value: '≈ 0.0065', tone: 'amber' },
          { op: '→' },
          { label: 'Answer', value: '≈ 6.99', tone: 'emerald' }
        ],
        tip: 'Compare the remainder against 10% and 1% of the denominator (1% of 612 = 6.12).'
      }
    ],
    whenNot: 'If two options are within 0.01 of each other (rare in banking DI), carefully compute 2 decimal places using exact remainder ÷ denominator.'
  },

  bodmas: {
    trigger: 'Use whenever an equation mixes whole + fraction parts, combines a² − b², or chains squares (11²–50²), cubes (2³–30³), roots & tables (11–30).',
    trap: 'NEVER convert big mixed fractions into huge improper fractions for **+ or −**! Separate **Wholes** and **Fractions** (and borrow 1 if the fraction turns negative).',
    patterns: [
      {
        title: 'Pattern A: Separate Wholes & Fractions (Zero Giant Numerators)',
        equation: '7⅔ + 5⅙ − 3½',
        boxes: [
          { label: 'Wholes', value: '7 + 5 − 3 = 9', tone: 'indigo' },
          { op: '+' },
          { label: 'Fractions', value: '(4+1−3)/6 = ⅓', tone: 'amber' },
          { op: '=' },
          { label: 'Answer', value: '9⅓', tone: 'emerald' }
        ],
        tip: 'If fraction sum goes negative (e.g., −5/12), borrow 1 from wholes: 9 − 5/12 = 8 7/12.'
      },
      {
        title: 'Pattern B: Difference of Squares (a² − b²)',
        equation: '33² − 17²',
        boxes: [
          { label: 'a − b', value: '16', tone: 'violet' },
          { op: '×' },
          { label: 'a + b', value: '50', tone: 'sky' },
          { op: '=' },
          { label: 'Answer', value: '800', tone: 'emerald' }
        ],
        tip: 'Keep pairs in mind that add or subtract to 10, 20, 30, 50, or 100 — instant multiplication!'
      },
      {
        title: 'Pattern C: Near-50 Squaring (≤50²) & Cube Powers (≤30³)',
        equation: '43²  (d = 50 − 43 = 7)',
        boxes: [
          { label: 'Left: 25 − d', value: '25 − 7 = 18', tone: 'amber' },
          { op: '|' },
          { label: 'Right: d² (2 dig)', value: '49', tone: 'sky' },
          { op: '=' },
          { label: 'Answer', value: '1849', tone: 'emerald' }
        ],
        tip: 'For 41²–49², do (25−d) | d² in 1 second! Check: 47² → (25−3)|09 = 2209.'
      }
    ],
    whenNot: 'For **multiplication or division** of mixed fractions, you MUST convert to improper fractions first. Whole/Fraction split is ONLY for + and −.'
  },

  secrets: {
    trigger: 'Your high-speed toolkit combining **Arthur Benjamin\'s Secrets of Mental Math** with Indian topper rules — strictly keeping × ≤ 3×2 (no 3×3!) and +/− ≤ 4-digit.',
    trap: 'Do NOT force one trick on every number! Check the **pattern fingerprint** first: ends in 5, sum-to-10, contains 11/37/99, close together, or a Friendly Product (`0` in the middle).',
    patterns: [
      {
        title: '1. Left-to-Right + Complements (Max 4-Digit) [Benjamin Ch.0–1]',
        equation: '1246 − 579   |   538 + 327',
        boxes: [
          { label: '1246 − 600', value: '646', tone: 'indigo' },
          { op: '+' },
          { label: 'Comp(79)', value: '21', tone: 'amber' },
          { op: '=' },
          { label: '667', value: '538+300+20+7=865', tone: 'emerald' }
        ],
        tip: 'Complement rule: "first digits add to 9, last adds to 10." Complement of 79 = 21!'
      },
      {
        title: '2. Friendly Products (0 in Middle!) [Benjamin Ch.3]',
        equation: '43 × 56   |   67 × 42',
        boxes: [
          { label: '43 × 7 = 301', value: '301 × 8 = 2408', tone: 'violet' },
          { op: '|' },
          { label: '67 × 6 = 402', value: '402 × 7 = 2814', tone: 'sky' }
        ],
        tip: 'Factor to hit a 0-in-the-middle product (102, 104, 105, 108, 201, 204, 301, 402, 504, 702, 801)!'
      },
      {
        title: '3. Factoring + ×11 for 3×2 (Zero Addition!) [Benjamin Ch.8]',
        equation: '637 × 56   |   853 × 44',
        boxes: [
          { label: '637 × 8 = 5096', value: '5096 × 7 = 35,672', tone: 'indigo' },
          { op: '|' },
          { label: '853 × 11 = 9383', value: '9383 × 4 = 37,532', tone: 'emerald' }
        ],
        tip: 'Whenever a 2-digit multiplier is composite (22, 33, 44, 56, 63, 72, 88), break it into ×11 or 1-digit factors!'
      },
      {
        title: '4. Close-Together (2×2 Only) & Subtraction Rounding [Benjamin Ch.8]',
        equation: '97 × 94   |   796 × 19',
        boxes: [
          { label: '100 × 91 + 18', value: '9,118', tone: 'amber' },
          { op: '|' },
          { label: '800×19 − 4×19', value: '15,200 − 76 = 15,124', tone: 'rose' }
        ],
        tip: 'Close-together: (z+a)(z+b) = z(z+a+b)+ab! Near round number: overshoot & subtract.'
      },
      {
        title: '5. Magic 37, 11, 99/999 Rules',
        equation: '37 × 18   |   47 × 999',
        boxes: [
          { label: '37 × 3×6', value: '111 × 6 = 666', tone: 'violet' },
          { op: '|' },
          { label: '47 − 1 | 999 − 46', value: '46,953', tone: 'emerald' }
        ],
        tip: '37 × 3k = kkk! And 2-digit × 999 = (n−1) | (999 − (n−1)). For 3-dig × 99, do 100n − n.'
      },
      {
        title: '6. Even Gap, Consecutive & Sum-to-10 Tricks',
        equation: '28×32  |  34×36  |  46×66  |  34×35',
        boxes: [
          { label: '30² − 2²', value: '896', tone: 'sky' },
          { label: '3×4 | 4×6', value: '1,224', tone: 'indigo' },
          { label: '4×6+6 | 36', value: '3,036', tone: 'amber' },
          { label: '34² + 34', value: '1,190', tone: 'emerald' }
        ],
        tip: 'Same tens + unit sum 10: t(t+1)|u₁u₂. Same unit + tens sum 10: (t₁t₂+u)|u². Consecutive: n²+n.'
      },
      {
        title: '7. Double & Half + ×5 / 25 / 125 (Strict Cap!)',
        equation: '35 × 16   |   48 × 125',
        boxes: [
          { label: '70 × 8', value: '560', tone: 'amber' },
          { op: '|' },
          { label: '(48 ÷ 8) × 1000', value: '6,000', tone: 'emerald' }
        ],
        tip: '×5 = ÷2×10 · ×25 = ÷4×100 · ×125 = ÷8×1000 (keep ×125 with 2-digit only to avoid 3×3!).'
      }
    ],
    whenNot: 'For **3×2 with awkward primes** (like 437 × 53), don\'t force Close-Together — use Subtraction/Addition split (437×50 + 437×3 = 21850 + 1311 = 23161)!'
  }
};

export const WORKED_EXAMPLES = {
  percent: [
    {
      title: 'Pre Concept 1: Anchor Split + Flip Combo',
      equation: '48% of 850 + 12% of 250 = ?',
      answer: '438',
      steps: [
        'Spot 48% as (50% − 2%).',
        '50% of 850 = 425. 1% = 8.5, so 2% = 17 → 425 − 17 = 408.',
        'Flip the second term: 12% of 250 = 250% of 12 = 24 + 6 = 30.',
        'Combine cleanly: 408 + 30 = 438.'
      ]
    },
    {
      title: 'Pre Concept 2: Flipping + Eighth Shortcut',
      equation: '64% of 250 + 37.5% of 560 = ?',
      answer: '370',
      steps: [
        'Spot 250 → flip immediately: 64% of 250 = 250% of 64.',
        '200% of 64 = 128, 50% of 64 = 32 → 128 + 32 = 160.',
        '37.5% = 3/8. Divide 560 by 8 FIRST → 70. Multiply by 3 → 210.',
        'Add mentally: 160 + 210 = 370.'
      ]
    },
    {
      title: 'Mains Concept 3: Above 100% + 1/7 Cyclic Rule',
      equation: '112.5% of 480 + 57.14% of 448 − 88% of 250 = ?',
      answer: '576',
      steps: [
        '112.5% = 1 + 1/8 → 480 + 60 = 540.',
        'Spot 57.14% ≈ 4/7 (loop 1-4-2-8-5-7 starts at 4×14=56 → .571428). 448 ÷ 7 = 64 → 64 × 4 = 256.',
        'Flip 88% of 250 = 2.5 × 88 = 176 + 44 = 220.',
        'Left-to-right: 540 + 256 = 796 → 796 − 220 = 576.'
      ]
    }
  ],

  approx: [
    {
      title: 'Pre Concept 1: Compensatory Rounding',
      equation: '47.89% of 839.7 + 19.12 × 14.9 ≈ ?',
      answer: '≈ 688',
      steps: [
        '47.89% → 48% (up 0.11), 839.7 → 840 (up 0.3).',
        '48% of 840 = 50% − 2% = 420 − 16.8 = 403.2 (~403).',
        '19.12 × 14.9 → 19 × 15 = (20−1)×15 = 285 (errors cancel!).',
        'Add: 403 + 285 = 688.'
      ]
    },
    {
      title: 'Pre Concept 2: Non-Perfect Square Root (Error ÷ 2g)',
      equation: '√(1800) + 62.42% of 799.8 ≈ ?',
      answer: '≈ 542.4',
      steps: [
        'Nearest square to 1800: g = 42 (42² = 1764). Error = 1800 − 1764 = +36.',
        'Benjamin shortcut: 36 ÷ (2 × 42) = 36 ÷ 84 ≈ 0.43 → √1800 ≈ 42.43.',
        '62.42% ≈ 5/8 of 800 = 500.',
        'Total ≈ 42.43 + 500 = 542.4.'
      ]
    },
    {
      title: 'Mains Concept 3: High Square (≤50²) + Cube Root (≤30³)',
      equation: '43.92² − ∛(13824.2) + 24.9% of 799.8 ≈ ?',
      answer: '≈ 2,112',
      steps: [
        '44² near-50 trick: d = 6 → (25−6) | 6² = 1936.',
        '∛13824: drop 824 → 13 lies between 2³=8 & 3³=27 (tens=2). Ends in 4 → unit=4 → 24!',
        '25% of 800 = 200.',
        'Combine: 1936 − 24 + 200 = 1912 + 200 = 2,112.'
      ]
    }
  ],

  elimination: [
    {
      title: 'Pre Concept 1: 5 Options me se Sahi Option Pakdo!',
      equation: '347 × 28 + 419 × 13 = ?   [Options: 15,163 | 15,147 | 15,183 | 15,129 | 15,191]',
      answer: '15,163  (Last digit 3, Digit Sum 7)',
      steps: [
        'Step 1 — Last Digit check: (7×8 = 56 → end 6) + (9×3 = 27 → end 7) = 13 → end me 3 aana chahiye! (15,147 · 15,129 · 15,191 turant bahar! Sirf 15,163 aur 15,183 bache.)',
        'Step 2 — Digit Sum (sab digits jodkar 1 digit banao): 347 → 3+4+7=14 → 5; 28 → 2+8=10 → 1; (5×1 = 5). 419 → 4+1 (skip 9) = 5; 13 → 1+3 = 4; (5×4 = 20 → 2+0 = 2). Total = 5 + 2 = 7!',
        'Check bache hue 2 options: 15,163 → 1+5+1+6+3 = 16 → 7 ✅ | 15,183 → 1+5+1+8+3 = 18 → 9 ❌. Answer mil gaya: 15,163!',
        'Bonus 11-Check (sirf tie hone par backup): 347 → (7+3)−4 = 6, 28 → 8−2 = 6 (6×6=36, 36−33 = 3). 419 → (9+4)−1 = 12−11 = 1, 13 → 3−1 = 2 (1×2 = 2). Total = 3+2 = 5. Check 15,163: (3+1+1)−(6+5) = −6 → +11 = 5 ✅!'
      ]
    },
    {
      title: 'Pre Concept 2: Subtraction me Negative Digit Sum aaye to +9!',
      equation: '854 × 16 − 239 × 24 = ?',
      answer: '7,928  (Last digit 8, Digit Sum 8)',
      steps: [
        'Last Digit: (4×6 = 24 → end 4) − (9×4 = 36 → end 6). Chhote se bada ghatega to 10 borrow lo → 14 − 6 = 8!',
        'Digit Sum: 854 (8+5+4=17→8) × 16 (1+6=7) = 56 → 5+6=11 → 2.',
        '239 (skip 9: 2+3=5) × 24 (2+4=6) = 30 → 3+0 = 3.',
        'Subtract: 2 − 3 = −1. Negative aaya to +9 add karo → −1 + 9 = 8! Check 7,928: ends in 8, sum 7+9+2+8 = 26 → 8 ✅.'
      ]
    },
    {
      title: 'Mains Concept 3: Squares (≤50²) + Multiplication',
      equation: '47² + 34² − 19 × 42 = ?',
      answer: '2,567  (Last digit 7, Digit Sum 2)',
      steps: [
        'Last Digit: 7² (49 → end 9) + 4² (16 → end 6) − (9×2 = 18 → end 8) → 9 + 6 − 8 = 7!',
        'Digit Sum: 47 (4+7=11→2) ka square 2² = 4; 34 (3+4=7) ka square 7² = 49 → 4.',
        '19 (skip 9 → 1) × 42 (4+2 = 6) = 6.',
        'Total Digit Sum = 4 + 4 − 6 = 2. Check 2,567: ends in 7, sum 2+5+6+7 = 20 → 2 ✅.'
      ]
    }
  ],

  division: [
    {
      title: 'Pre Concept 1: Divisor Ends in 5 (Double & ÷10)',
      equation: '890 ÷ 45 ≈ ?',
      answer: '19 ⁷⁄₉ (≈ 19.78)',
      steps: [
        'Spot divisor ending in 5! Double BOTH numerator and denominator.',
        '890 × 2 = 1780; 45 × 2 = 90 → cancels to 178 ÷ 9.',
        'Divide by single digit 9: 9×19 = 171, remainder 7 → 19 ⁷⁄₉.',
        'Since 1/9 = .111, 7/9 = .777 → ≈ 19.78!'
      ]
    },
    {
      title: 'Pre Concept 2: Overshoot Remainder (Benjamin Ch.4)',
      equation: '491 ÷ 62 ≈ ?',
      answer: '7 ⁵⁷⁄₆₂ (≈ 7.92)',
      steps: [
        'Look at 62 × 8 = 496 — just 5 above 491!',
        'Instead of struggling with 62×7, overshoot: 8 − 5/62.',
        'Since 1% of 62 = 0.62, 5 ÷ 62 ≈ 0.08 (just over 8%).',
        'Answer: 8 − 0.08 = 7.92!'
      ]
    },
    {
      title: 'Mains Concept 3: DI Percentage Ratio Anchor',
      equation: '(2480 ÷ 3650) × 100 ≈ ?',
      answer: '≈ 67.9%',
      steps: [
        'Anchor at 50% of 3650 = 1825. Remaining gap = 2480 − 1825 = 655.',
        '10% = 365 → 20% = 730.',
        '655 is 75 short of 730. Since 1% = 36.5, 75 ≈ 2.05%.',
        'Combine: 50% + 20% − 2.05% ≈ 67.95%!'
      ]
    }
  ],

  bodmas: [
    {
      title: 'Pre Concept 1: Mixed Fractions (Negative Borrow Trap)',
      equation: '12¼ + 5⅙ − 8⅚ = ?',
      answer: '8 ⁷⁄₁₂',
      steps: [
        'Do NOT convert to improper fractions! Wholes first: 12 + 5 − 8 = 9.',
        'Fractions (LCM 12): 3/12 + 2/12 − 10/12 = −5/12 (NEGATIVE!).',
        'Borrow 1 from 9 → 8 + (1 − 5/12) = 8 ⁷⁄₁₂!'
      ]
    },
    {
      title: 'Pre Concept 2: Algebraic a² − b² + Fraction %',
      equation: '33² − 17² + 37.5% of 480 − √625 = ?',
      answer: '955',
      steps: [
        'Spot a² − b²: (33−17)(33+17) = 16 × 50 = 800.',
        '37.5% = 3/8 → 480 ÷ 8 = 60 → 60 × 3 = 180.',
        '√625 = 25 (25² = 625).',
        'Left-to-right: 800 + 180 − 25 = 955!'
      ]
    },
    {
      title: 'Mains Concept 3: Cubes (≤30³) + Near-50 Square + Cube Root',
      equation: '14³ ÷ 28 + 26² − ∛17576 = ?',
      answer: '748',
      steps: [
        'Recall 14³ = 2744. Divide by 28: 28×90=2520, rem 224 → 224÷28=8 → 98! (Or factor: 14×14×14 / 28 = 7×14 = 98!)',
        'Recall 26² = 676.',
        'Cube root ∛17576: 17 between 2³=8 & 3³=27 (tens=2), ends in 6 → 26!',
        'Combine: 98 + 676 − 26 = 98 + 650 = 748!'
      ]
    }
  ],

  secrets: [
    {
      title: 'Secret 1: Friendly Product + Factoring (Zero Addition!)',
      equation: '637 × 56 = ?  (3×2 only!)',
      answer: '35,672',
      steps: [
        'Break 56 into 1-digit factors: 56 = 8 × 7.',
        'Step 1 (left-to-right): 637 × 8 = (600×8) + (30×8) + (7×8) = 4800 + 240 + 56 = 5,096!',
        'Spot how clean 5,096 is (almost 5,100!).',
        'Step 2: 5096 × 7 = (5100×7) − (4×7) = 35,700 − 28 = 35,672!'
      ]
    },
    {
      title: 'Secret 2: Factoring + Magic ×11 (Zero Carrying Mess!)',
      equation: '853 × 44 = ?  (3×2 only!)',
      answer: '37,532',
      steps: [
        'Break 44 into 11 × 4.',
        'Multiply 853 × 11 right-to-left: 3 | (5+3=8) | (8+5=13 → write 3, carry 1) | (8+1=9) → 9,383!',
        'Now multiply 9,383 × 4 left-to-right: 36,000 + 1,200 + 320 + 12 = 37,532!'
      ]
    },
    {
      title: 'Secret 3: Close-Together (2×2) & Subtraction Complement',
      equation: '97 × 94 + (1246 − 579) = ?',
      answer: '9,785',
      steps: [
        '97 × 94 (both near 100, d = −3 and −6): 100 × (97−6) + (3×6) = 9,100 + 18 = 9,118!',
        '1246 − 579 (complement of 79 is 21): 1246 − 600 = 646 → 646 + 21 = 667!',
        'Add left-to-right: 9118 + 600 = 9718 → + 67 = 9,785!'
      ]
    },
    {
      title: 'Secret 4: Magic 37, 999 & Even Gap Combo',
      equation: '37 × 18 + 47 × 999 − 28 × 32 = ?',
      answer: '46,723',
      steps: [
        '37 × 18 = 37 × (3×6) = 111 × 6 = 666!',
        '47 × 999 = (47−1) | (999 − 46) = 46,953!',
        '28 × 32 (Even Gap around 30): 30² − 2² = 900 − 4 = 896!',
        'Combine: 46,953 − 896 = 46,057 → 46,057 + 666 = 46,723!'
      ]
    }
  ]
};

// Supercharged Cheat Drawer Data
function buildRangeSquares(start, end) {
  const out = [];
  for (let n = start; n <= end; n++) out.push([n, n * n]);
  return out;
}
function buildRangeCubes(start, end) {
  const out = [];
  for (let n = start; n <= end; n++) out.push([n, n * n * n]);
  return out;
}
function buildTables(start, end) {
  const out = [];
  for (let t = start; t <= end; t++) {
    out.push({ table: t, vals: [2, 3, 4, 5, 6, 7, 8, 9].map(m => t * m) });
  }
  return out;
}

export const CHEAT_DRAWER_DATA = {
  fractions: [
    ['1/2', '50%'], ['1/3', '33.33%'], ['2/3', '66.66%'],
    ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%'],
    ['1/6', '16.66%'], ['5/6', '83.33%'], ['1/7', '14.28%'],
    ['2/7', '28.57%'], ['3/7', '42.85%'], ['4/7', '57.14%'],
    ['1/8', '12.5%'], ['3/8', '37.5%'], ['5/8', '62.5%'],
    ['7/8', '87.5%'], ['1/9', '11.11%'], ['1/11', '9.09%'],
    ['1/12', '8.33%'], ['1/14', '7.14%'], ['1/15', '6.66%'],
    ['1/16', '6.25%'], ['1/20', '5%'], ['1/24', '4.16%']
  ],
  seventhsCycle: [
    ['1/7', '.142857'], ['2/7', '.285714'], ['3/7', '.428571'],
    ['4/7', '.571428'], ['5/7', '.714285'], ['6/7', '.857142']
  ],
  squares: buildRangeSquares(11, 50),
  cubes: buildRangeCubes(2, 30),
  tables: buildTables(11, 30),
  friendlyProducts: [
    '12×9=108', '13×8=104', '15×7=105', '17×6=102', '18×6=108',
    '21×5=105', '23×9=207', '25×4=100', '25×8=200', '26×4=104',
    '27×4=108', '29×7=203', '34×3=102', '35×3=105', '36×3=108',
    '38×8=304', '41×5=205', '43×7=301', '44×7=308', '45×9=405',
    '51×2=102', '52×2=104', '53×2=106', '54×2=108', '56×9=504',
    '61×5=305', '63×8=504', '67×3=201', '67×6=402', '68×3=204',
    '72×7=504', '76×4=304', '77×4=308', '78×9=702', '81×5=405',
    '84×6=504', '88×8=704', '89×9=801'
  ],
  magicRules: [
    { name: 'Magic 37', rule: '37 × 3k = kkk (e.g., 37 × 18 = 666, 37 × 27 = 999)' },
    { name: 'Magic 11', rule: 'Sum adjacent digits right→left, carry 1 if ≥10 (853 × 11 = 9383)' },
    { name: 'Magic 99 / 999', rule: '2-dig × 999 = (n−1) | (999−n+1); 3-dig × 99 = 100n − n' },
    { name: 'Same Tens, Unit Sum 10', rule: 't(t+1) | u₁u₂  (34 × 36 = 1224, 73 × 77 = 5621)' },
    { name: 'Same Unit, Tens Sum 10', rule: '(t₁t₂ + u) | u²  (46 × 66 = 3036, 38 × 78 = 2964)' },
    { name: 'Ends in 5 Square (≤45)', rule: 'n(n+1) | 25  (35² = 1225, 45² = 2025)' },
    { name: 'Near-50 Square (≤50²)', rule: '(25 − d) | d²  (43² → 18 | 49 = 1849)' },
    { name: 'Even Gap / Consecutive', rule: '(m−d)(m+d) = m²−d²  ·  n(n+1) = n²+n' },
    { name: '2-Sec Cube Root (≤30³)', rule: 'Drop last 3 digits → cube range; swap 2↔8, 3↔7 only!' },
    { name: '11-Check (Backup Tie-Breaker)', rule: 'Right se + − + − karo; negative aaye to +11 add karo (15,163 → 5−11 = −6 → +11 = 5)' },
    { name: 'Divisor Ends in 5 / 25 / 75', rule: '÷x5 → double both & ÷10  ·  ÷25 → ×4/100  ·  ÷75 → ×4/300' },
    { name: '×5 / ×25 / ×125', rule: '×5 = ÷2×10  ·  ×25 = ÷4×100  ·  ×125 = ÷8×1000 (2-dig base!)' }
  ]
};
