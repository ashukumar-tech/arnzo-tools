import {
  type ExpansionTopicSpec,
  fmtCurr,
  fmtDec,
  fmtPctVal,
  mkRow,
  numField,
  pNum,
  selField,
  slugifyTopic,
  textField,
} from '@/src/utils/expansion/types';

export const SECTORS_BATCH_4: ExpansionTopicSpec[] = [
  // ==================== 16. EDUCATION (10) ====================
  {
    id: slugifyTopic('Education', 'Cumulative GPA Semester Projector'),
    name: 'Cumulative GPA Semester Projector',
    sector: 'Education',
    shortDescription: 'Calculate weighted impact of current semester course grades and credit hours on overall cumulative GPA.',
    usageNote: 'Enter prior cumulative GPA, completed credits, planned new credits, and projected term GPA (0–4.0 scale).',
    benchmarkLabel: 'Projected Cumulative GPA',
    defaultFloor: 2.0,
    defaultCeiling: 4.0,
    checklistItems: [
      'Confirm institution grading scale (4.0 standard vs. weighted honors/AP)',
      'Exclude pass/fail or non-credit audited labs from GPA denominator',
      'Verify retake grade-replacement policy in student handbook',
      'Check scholarship or honor-roll minimum cumulative GPA cutoff',
      'Re-run semester target mid-term after weighted quiz/exam scores post',
    ],
    templateBody: (org, owner, period) =>
      `# Academic Cumulative GPA Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: New GPA = (Prior GPA × Prior Credits + Term GPA × Term Credits) / Total Credits\n- Scale: 4.0 unweighted university standard.`,
    fields: [
      numField('priorGpa', 'Current Cumulative GPA (0–4.0)', '3.35', '0'),
      numField('priorCreds', 'Completed Graded Credits', '60', '1'),
      numField('termGpa', 'Projected Semester GPA (0–4.0)', '3.80', '0'),
      numField('termCreds', 'Current Semester Credits', '15', '1'),
    ],
    compute: (i) => {
      const pGpa = Math.max(0, Math.min(4.0, pNum(i, 'priorGpa', 3.35)));
      const pCred = Math.max(0, pNum(i, 'priorCreds', 60));
      const tGpa = Math.max(0, Math.min(4.0, pNum(i, 'termGpa', 3.8)));
      const tCred = Math.max(1, pNum(i, 'termCreds', 15));
      const totalCreds = pCred + tCred;
      const newGpa = (pGpa * pCred + tGpa * tCred) / totalCreds;
      const delta = newGpa - pGpa;
      return {
        rows: [
          mkRow('Projected Cumulative GPA', fmtDec(newGpa, 3), true, newGpa >= 3.5 ? 'positive' : newGpa < 2.0 ? 'danger' : 'neutral'),
          mkRow('Net GPA Change', `${delta >= 0 ? '+' : ''}${fmtDec(delta, 3)} points`, true),
          mkRow('Total Graded Credits Completed', `${fmtDec(totalCreds, 0)} credits`),
        ],
        warnings: newGpa < 2.0 ? ['Cumulative GPA below 2.0—review academic standing requirements with advisor.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Attendance Threshold Margin Calc'),
    name: 'Attendance Threshold Margin Calc',
    sector: 'Education',
    shortDescription: 'Calculate exact classes safely skippable or consecutive sessions required to maintain target attendance %.',
    usageNote: 'Enter total classes held, classes attended so far, and mandatory minimum institution attendance threshold %.',
    benchmarkLabel: 'Current Attendance (%)',
    defaultFloor: 75,
    defaultCeiling: 100,
    checklistItems: [
      'Confirm whether excused medical/duty leaves reduce the total denominator',
      'Check lab practicals vs. theory lectures for separate threshold tracking',
      'Preserve a +3% attendance buffer against surprise schedule changes',
      'Verify mid-semester exam detention cutoff dates early',
      'Track attendance weekly in portal to avoid sudden exam ineligibility',
    ],
    templateBody: (org, owner, period) =>
      `# Attendance Margin Tracker — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Target Minimum Attendance = 75% (or local institutional requirement).`,
    fields: [
      numField('held', 'Total Classes Held So Far', '48', '1'),
      numField('attended', 'Classes Attended So Far', '39', '0'),
      numField('reqPct', 'Required Minimum Attendance (%)', '75', '1'),
    ],
    compute: (i) => {
      const held = Math.max(1, pNum(i, 'held', 48));
      const att = Math.max(0, Math.min(held, pNum(i, 'attended', 39)));
      const req = Math.max(1, Math.min(99, pNum(i, 'reqPct', 75))) / 100;
      const curPct = (att / held) * 100;
      const canMiss = curPct >= req * 100 ? Math.floor(att / req - held) : 0;
      const mustAttend = curPct < req * 100 ? Math.ceil((req * held - att) / (1 - req)) : 0;
      return {
        rows: [
          mkRow('Current Attendance Rate', fmtPctVal(curPct), true, curPct >= req * 100 ? 'positive' : 'danger'),
          mkRow(
            curPct >= req * 100 ? 'Classes Safe to Miss Now' : 'Consecutive Classes Needed to Recover',
            curPct >= req * 100 ? `${canMiss} sessions` : `${mustAttend} consecutive classes`,
            true,
          ),
          mkRow('Classes Missed So Far', `${fmtDec(held - att, 0)} sessions`),
        ],
        warnings: curPct < req * 100 ? [`Below ${fmtPctVal(req * 100)} rule—attend the next ${mustAttend} classes uninterrupted to recover eligibility.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Curve / Z-Score Exam Normalizer'),
    name: 'Curve / Z-Score Exam Normalizer',
    sector: 'Education',
    shortDescription: 'Rescale raw exam marks onto a target class mean and standard deviation using Gaussian Z-score grading.',
    usageNote: 'Enter raw student exam mark, raw cohort mean, raw std dev, target mean, and target std dev.',
    benchmarkLabel: 'Curved Exam Score',
    defaultFloor: 0,
    defaultCeiling: 100,
    checklistItems: [
      'Confirm raw standard deviation > 0 before running Z-score curve',
      'Clamp final curved score cleanly to [0, 100] exam ceiling',
      'Inspect outlier high scorers so curving never unfairly penalizes top raw scores',
      'Share transparent grading rubric weights alongside normalized cohort mean',
      'Compare Z-score shift against flat-boost or root-curve methods',
    ],
    templateBody: (org, owner, period) =>
      `# Z-Score Exam Grading Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Z = (Raw - RawMean) / RawSD | Curved = TargetMean + Z × TargetSD.`,
    fields: [
      numField('rawScore', 'Student Raw Score', '68'),
      numField('rawMean', 'Class Raw Mean', '61'),
      numField('rawSd', 'Class Raw Std Dev', '12', '0.5'),
      numField('targetMean', 'Target Curved Mean', '76'),
      numField('targetSd', 'Target Curved Std Dev', '10', '0.5'),
    ],
    compute: (i) => {
      const raw = pNum(i, 'rawScore', 68);
      const rMean = pNum(i, 'rawMean', 61);
      const rSd = Math.max(0.1, pNum(i, 'rawSd', 12));
      const tMean = pNum(i, 'targetMean', 76);
      const tSd = Math.max(0.1, pNum(i, 'targetSd', 10));
      const z = (raw - rMean) / rSd;
      const curved = Math.max(0, Math.min(100, tMean + z * tSd));
      const shift = curved - raw;
      return {
        rows: [
          mkRow('Curved Exam Score (Clamped 0–100)', fmtDec(curved, 2), true, curved >= 70 ? 'positive' : 'neutral'),
          mkRow('Standardized Z-Score', `${z >= 0 ? '+' : ''}${fmtDec(z, 2)} σ`, true),
          mkRow('Score Adjustment Delta', `${shift >= 0 ? '+' : ''}${fmtDec(shift, 2)} pts`),
        ],
        warnings: shift < 0 ? ['Target curve lowers this raw score—verify you apply MAX(raw, curved) if policy protects raw points.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Spaced Repetition Review Load'),
    name: 'Spaced Repetition Review Load',
    sector: 'Education',
    shortDescription: 'Estimate daily steady-state Anki/SRS flashcard review queue volume and daily study minutes.',
    usageNote: 'Enter new cards introduced per day, average retention multiplier (~7–10x), and review seconds per card.',
    benchmarkLabel: 'Daily Active Reviews',
    defaultFloor: 10,
    defaultCeiling: 600,
    checklistItems: [
      'Maintain steady daily new-card cap instead of cramming erratic spikes',
      'Monitor True Retention % around 85%–92% (adjust FSRS/ease intervals)',
      'Suspend "leech" cards failing >8 lapses and rewrite atomic cloze prompts',
      'Keep steady daily review burden comfortably under 45 minutes',
      'Enable vacation catch-up caps cleanly ahead of breaks or exams',
    ],
    templateBody: (org, owner, period) =>
      `# Spaced Repetition Deck Load Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Empirical Steady-State Rule: Mature Daily Reviews ≈ 7.5× to 10× Daily New Cards.`,
    fields: [
      numField('newPerDay', 'New Cards Added / Day', '20', '1'),
      numField('retFactor', 'Maturity Review Multiplier (FSRS/SM2)', '8.5', '1'),
      numField('secPerCard', 'Avg Seconds per Card Review', '9', '1'),
    ],
    compute: (i) => {
      const nc = Math.max(1, pNum(i, 'newPerDay', 20));
      const mult = Math.max(2, pNum(i, 'retFactor', 8.5));
      const sec = Math.max(2, pNum(i, 'secPerCard', 9));
      const steadyReviews = Math.round(nc * mult);
      const totalDaily = nc + steadyReviews;
      const dailyMinutes = (totalDaily * sec) / 60;
      const annualCards = nc * 365;
      return {
        rows: [
          mkRow('Steady-State Daily Queue', `${totalDaily} cards/day`, true, dailyMinutes > 60 ? 'warning' : 'positive'),
          mkRow('Estimated Daily Study Time', `${fmtDec(dailyMinutes, 1)} mins/day`, true),
          mkRow('Cards Memorized Annually', `${fmtDec(annualCards, 0)} cards/yr`),
        ],
        warnings: dailyMinutes > 75 ? ['Projected study queue exceeds 75 mins/day—cap new cards to 15/day to avoid burnout.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Student Loan Grace Interest Accrual'),
    name: 'Student Loan Grace Interest Accrual',
    sector: 'Education',
    shortDescription: 'Model simple daily interest accrued during college and post-graduation 6-month grace before capitalization.',
    usageNote: 'Enter unsubsidized loan principal, annual interest APR %, and total in-school + grace months before repayment.',
    benchmarkLabel: 'Accrued Interest Before Repayment ($)',
    defaultFloor: 0,
    defaultCeiling: 50000,
    checklistItems: [
      'Separate subsidized loans (interest-free in grace) from unsubsidized balances',
      'Check if paying monthly interest-only prevents principal capitalization',
      'Verify autopay 0.25% rate reduction eligibility with loan servicer',
      'Apply early micro-payments strictly toward highest-APR unsubsidized tranche',
      'Save payoff amortization schedule ahead of first required installment date',
    ],
    templateBody: (org, owner, period) =>
      `# Student Loan Grace Interest Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Daily Accrual = Principal × (APR / 365.25) × Grace/Study Days.`,
    fields: [
      numField('principal', 'Unsubsidized Principal Balance ($)', '28000'),
      numField('aprPct', 'Fixed Annual Interest Rate (%)', '6.53'),
      numField('monthsAccrual', 'In-School + Grace Period (Months)', '30', '1'),
    ],
    compute: (i) => {
      const p = Math.max(0, pNum(i, 'principal', 28000));
      const apr = Math.max(0, pNum(i, 'aprPct', 6.53)) / 100;
      const mo = Math.max(0, pNum(i, 'monthsAccrual', 30));
      const dailyInterest = (p * apr) / 365.25;
      const accrued = p * apr * (mo / 12);
      const newCapBalance = p + accrued;
      return {
        rows: [
          mkRow('Total Interest Accrued Before Repayment', fmtCurr(accrued), true, 'warning'),
          mkRow('Post-Capitalization Principal Balance', fmtCurr(newCapBalance), true),
          mkRow('Daily Simple Interest Burn', fmtCurr(dailyInterest)),
        ],
        warnings: accrued > p * 0.15 ? ['Accrued unpaid interest tops 15% of original loan—consider paying interest-only during school/grace.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Course Completion Time Planner'),
    name: 'Course Completion Time Planner',
    sector: 'Education',
    shortDescription: 'Break MOOC video lectures, lab exercises, and quizzes into achievable weekly study hours and finish week.',
    usageNote: 'Enter total video lecture hours, hands-on practice multiplier (1.5–2.5x), playback speed, and weekly hours.',
    benchmarkLabel: 'Weeks to Course Completion',
    defaultFloor: 1,
    defaultCeiling: 52,
    checklistItems: [
      'Budget 1.5x–2.0x hands-on lab/note hours for every 1h of video content',
      'Lock 3–4 fixed calendar time blocks weekly for consistent pacing',
      'Download offline slides/transcripts ahead of travel commutes',
      'Include final capstone project or exam prep week cleanly in deadline',
      'Track module checklist completion percentage every Sunday evening',
    ],
    templateBody: (org, owner, period) =>
      `# Online Curriculum Completion Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Net Effort = (Video Hours / Speed) + (Video Hours × Lab Practice Ratio).`,
    fields: [
      numField('videoHrs', 'Total Course Video Hours', '32', '1'),
      numField('speed', 'Playback Speed Multiplier', '1.25', '0.1'),
      numField('practiceMult', 'Exercises / Reading Multiplier (x Video)', '1.0', '0.25'),
      numField('hrsPerWeek', 'Committed Study Hours / Week', '6', '1'),
    ],
    compute: (i) => {
      const vHrs = Math.max(1, pNum(i, 'videoHrs', 32));
      const spd = Math.max(0.75, Math.min(2.5, pNum(i, 'speed', 1.25)));
      const prac = Math.max(0, pNum(i, 'practiceMult', 1.0));
      const wkHrs = Math.max(0.5, pNum(i, 'hrsPerWeek', 6));
      const totalEffort = vHrs / spd + vHrs * prac;
      const weeks = totalEffort / wkHrs;
      return {
        rows: [
          mkRow('Estimated Weeks to Finish', `${fmtDec(weeks, 1)} weeks`, true, 'positive'),
          mkRow('Total Study Effort Required', `${fmtDec(totalEffort, 1)} hours`, true),
          mkRow('Watch Time vs Practice Split', `${fmtDec(vHrs / spd, 1)}h watch + ${fmtDec(vHrs * prac, 1)}h practice`),
        ],
        warnings: weeks > 26 ? ['Timeline >6 months risks completion drop-off—increase weekly study block or split into modules.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Weighted Rubric Grader Helper'),
    name: 'Weighted Rubric Grader Helper',
    sector: 'Education',
    shortDescription: 'Combine multi-category course assessment scores and percentage weights into clean final grade marks.',
    usageNote: 'Enter earned scores and category weights (%) for Exams, Labs/Projects, Quizzes, and Participation.',
    benchmarkLabel: 'Weighted Final Grade (%)',
    defaultFloor: 0,
    defaultCeiling: 100,
    checklistItems: [
      'Confirm category percentage weights sum accurately to 100%',
      'Drop lowest quiz rule applied cleanly before summing category average',
      'Check syllabus rounding rule (e.g., 89.5% vs. strict 90.0% cutoff)',
      'Verify minimum final-exam pass condition independently of course average',
      'Export semester score breakdown transparently before final grades lock',
    ],
    templateBody: (org, owner, period) =>
      `# Syllabus Weighted Grade Breakdown — ${org}\nOwner: ${owner} | Period: ${period}\n- Final Grade = Sum(Category Score × Category Weight%) / Sum(Weights).`,
    fields: [
      numField('s1', 'Exams Score (%)', '84'),
      numField('w1', 'Exams Weight (%)', '45'),
      numField('s2', 'Projects & Labs Score (%)', '92'),
      numField('w2', 'Projects Weight (%)', '35'),
      numField('s3', 'Quizzes & Participation (%)', '95'),
      numField('w3', 'Quizzes Weight (%)', '20'),
    ],
    compute: (i) => {
      const s1 = pNum(i, 's1', 84), w1 = Math.max(0, pNum(i, 'w1', 45));
      const s2 = pNum(i, 's2', 92), w2 = Math.max(0, pNum(i, 'w2', 35));
      const s3 = pNum(i, 's3', 95), w3 = Math.max(0, pNum(i, 'w3', 20));
      const totW = Math.max(1, w1 + w2 + w3);
      const weighted = (s1 * w1 + s2 * w2 + s3 * w3) / totW;
      const letter = weighted >= 93 ? 'A' : weighted >= 90 ? 'A-' : weighted >= 87 ? 'B+' : weighted >= 83 ? 'B' : weighted >= 80 ? 'B-' : weighted >= 70 ? 'C' : weighted >= 60 ? 'D' : 'F';
      return {
        rows: [
          mkRow('Weighted Final Percentage', `${fmtDec(weighted, 2)}% (Grade ${letter})`, true, weighted >= 80 ? 'positive' : 'neutral'),
          mkRow('Total Rubric Weight Sum', `${fmtDec(totW, 0)}%`),
        ],
        warnings: Math.abs(totW - 100) > 0.1 ? [`Category weights currently sum to ${totW}% instead of 100%—normalized automatically.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Class Rank Percentile Estimator'),
    name: 'Class Rank Percentile Estimator',
    sector: 'Education',
    shortDescription: 'Convert academic class position and total cohort headcount cleanly into top-decile & percentile standing.',
    usageNote: 'Enter student class rank position (#1 = highest) and total graduating class cohort size.',
    benchmarkLabel: 'Top Class Percentile (%)',
    defaultFloor: 0.1,
    defaultCeiling: 100,
    checklistItems: [
      'Confirm whether rank counts unweighted vs. AP/honors weighted GPA',
      'Distinguish "Top X%" rank cleanly from standard "Xth Percentile" convention',
      'Handle tied GPAs consistently with school transcript reporting policy',
      'Verify Latin honors (Summa / Magna / Cum Laude) percentage tiers',
      'Update rank standing after final senior spring semester grade freeze',
    ],
    templateBody: (org, owner, period) =>
      `# Academic Class Rank & Percentile — ${org}\nOwner: ${owner} | Period: ${period}\n- Top Standing % = (Rank / Class Size) × 100\n- Beats % (Percentile) = ((Class Size - Rank) / Class Size) × 100.`,
    fields: [
      numField('rank', 'Student Class Position (#1 = Highest)', '18', '1'),
      numField('cohort', 'Total Graduating Class Size', '420', '1'),
    ],
    compute: (i) => {
      const cohort = Math.max(1, Math.round(pNum(i, 'cohort', 420)));
      const rank = Math.max(1, Math.min(cohort, Math.round(pNum(i, 'rank', 18))));
      const topPct = (rank / cohort) * 100;
      const percentile = ((cohort - rank) / cohort) * 100;
      const tier = topPct <= 10 ? 'Top Decile (Top 10%)' : topPct <= 25 ? 'Top Quartile (Top 25%)' : topPct <= 50 ? 'Upper Half' : 'Lower Half';
      return {
        rows: [
          mkRow('Top Standing Tier', `Top ${fmtDec(topPct, 1)}% (${tier})`, true, topPct <= 25 ? 'positive' : 'neutral'),
          mkRow('Standard Percentile (Beating Peers)', `${fmtDec(percentile, 1)}th percentile`, true),
          mkRow('Students Ranked Ahead', `${rank - 1} peers`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Scholarship Net Tuition Gap Calc'),
    name: 'Scholarship Net Tuition Gap Calc',
    sector: 'Education',
    shortDescription: 'Compare total university cost of attendance against scholarships, grants, work-study, and out-of-pocket gap.',
    usageNote: 'Enter tuition + room/board Cost of Attendance (COA), merit/need grants, family savings, and 4-year projection.',
    benchmarkLabel: 'Annual Unmet Funding Gap ($)',
    defaultFloor: 0,
    defaultCeiling: 80000,
    checklistItems: [
      'Confirm renewal GPA requirements on merit scholarships across all 4 years',
      'Adjust projected upper-division off-campus housing/meal costs accurately',
      'Avoid counting unsubsidized parent PLUS loans as free "gift aid"',
      'Check if external outside private scholarships reduce institutional need aid',
      'Compare net 4-year out-of-pocket burden cleanly across finalist schools',
    ],
    templateBody: (org, owner, period) =>
      `# University Financial Aid Net Gap — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Price = Cost of Attendance (Tuition + Living) - Gift Grants/Scholarships\n- Remaining Gap = Net Price - 529/Savings/Work-Study.`,
    fields: [
      numField('coa', 'Annual Sticker Cost of Attendance ($)', '54000'),
      numField('grants', 'Merit + Need Scholarships ($)', '24000'),
      numField('savings', 'Annual Family Cash / Work-Study ($)', '14000'),
      numField('yrs', 'Remaining Degree Years', '4', '1'),
    ],
    compute: (i) => {
      const coa = Math.max(0, pNum(i, 'coa', 54000));
      const grants = Math.max(0, pNum(i, 'grants', 24000));
      const sav = Math.max(0, pNum(i, 'savings', 14000));
      const yrs = Math.max(1, pNum(i, 'yrs', 4));
      const netPrice = Math.max(0, coa - grants);
      const annualGap = Math.max(0, netPrice - sav);
      const totalBorrowing = annualGap * yrs;
      const grantDiscPct = coa > 0 ? (grants / coa) * 100 : 0;
      return {
        rows: [
          mkRow('Annual Out-of-Pocket Borrowing Gap', fmtCurr(annualGap), true, annualGap > 20000 ? 'warning' : 'positive'),
          mkRow('Projected Degree Total Debt Gap', fmtCurr(totalBorrowing), true),
          mkRow('Net Annual Price After Gift Aid', fmtCurr(netPrice)),
          mkRow('Effective Scholarship Discount', fmtPctVal(grantDiscPct)),
        ],
        warnings: totalBorrowing > 60000 ? ['Projected 4-year borrowing exceeds $60k—weigh lower-cost community transfer or merit offers.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Education', 'Pomodoro Focus Session Planner'),
    name: 'Pomodoro Focus Session Planner',
    sector: 'Education',
    shortDescription: 'Calculate completed Pomodoro focus cycles, rest breaks, and net deep-study minutes cleanly.',
    usageNote: 'Enter available total study window (mins), focus sprint length (25/50m), short break, and long-break cadence.',
    benchmarkLabel: 'Net Deep-Study Minutes',
    defaultFloor: 25,
    defaultCeiling: 480,
    checklistItems: [
      'Silence phone notifications & close unrelated tabs prior to sprint start',
      'Pick one specific atomic deliverable per Pomodoro cycle',
      'Step physically away from desk during 5–10m breaks for eyes/posture',
      'Schedule extended 15–25m recovery break after every 4th sprint',
      'Log finished vs. interrupted sprints to tune personal focus stamina',
    ],
    templateBody: (org, owner, period) =>
      `# Deep-Work Pomodoro Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard Ratio: 25m Sprint + 5m Break (or 50m Deep Block + 10m Break).`,
    fields: [
      numField('availMin', 'Total Study Window Available (Min)', '180', '25'),
      numField('focusMin', 'Focus Sprint Length (Min)', '25', '5'),
      numField('breakMin', 'Short Break Between Sprints (Min)', '5', '1'),
    ],
    compute: (i) => {
      const avail = Math.max(15, pNum(i, 'availMin', 180));
      const focus = Math.max(10, pNum(i, 'focusMin', 25));
      const brk = Math.max(0, pNum(i, 'breakMin', 5));
      const cycleLen = focus + brk;
      const cycles = Math.max(1, Math.floor((avail + brk) / cycleLen));
      const deepMin = Math.min(avail, cycles * focus);
      const effPct = (deepMin / avail) * 100;
      return {
        rows: [
          mkRow('Completed Pomodoro Cycles', `${cycles} sprints`, true, 'positive'),
          mkRow('Net Deep-Work Focus Time', `${deepMin} mins (${fmtDec(deepMin / 60, 2)} hrs)`, true),
          mkRow('Study Efficiency Share', fmtPctVal(effPct)),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 17. IT (10) ====================
  {
    id: slugifyTopic('IT', 'Backup Retention Storage (GFS)'),
    name: 'Backup Retention Storage (GFS)',
    sector: 'IT',
    shortDescription: 'Calculate total object-storage footprint across Grandfather-Father-Son daily, weekly, and monthly backups.',
    usageNote: 'Enter full uncompressed dataset size, incremental change rate %, compression ratio, and GFS retention counts.',
    benchmarkLabel: 'Total Backup Storage (TB)',
    defaultFloor: 0.1,
    defaultCeiling: 500,
    checklistItems: [
      'Enforce 3-2-1-1-0 backup rule (offsite + immutable air-gap copy)',
      'Verify compression/dedupe factor on actual database dump benchmarks',
      'Automate restore verification drills monthly on fresh staging VMs',
      'Account for S3/R2 minimum retention billing rules on short-lived snapshots',
      'Prune orphaned volume snapshots automatically via lifecycle rules',
    ],
    templateBody: (org, owner, period) =>
      `# GFS Backup Capacity Sizing — ${org}\nOwner: ${owner} | Period: ${period}\n- Scheme: Daily (Son) + Weekly (Father) + Monthly (Grandfather)\n- Target: Keep <= 70% allocated archive bucket quota.`,
    fields: [
      numField('baseGb', 'Source Dataset Size (GB)', '1200', '1'),
      numField('compRatio', 'Compression / Dedupe Ratio (e.g. 2.0 = 50%)', '1.8', '1'),
      numField('dailyCount', 'Daily Retention Points (Son)', '14', '1'),
      numField('weeklyCount', 'Weekly Retention Points (Father)', '8', '0'),
      numField('monthlyCount', 'Monthly Retention Points (Grandfather)', '12', '0'),
      numField('dailyDeltaPct', 'Avg Daily Change Rate (%)', '4'),
    ],
    compute: (i) => {
      const base = Math.max(1, pNum(i, 'baseGb', 1200));
      const comp = Math.max(1, pNum(i, 'compRatio', 1.8));
      const d = Math.max(0, pNum(i, 'dailyCount', 14));
      const w = Math.max(0, pNum(i, 'weeklyCount', 8));
      const m = Math.max(0, pNum(i, 'monthlyCount', 12));
      const delta = Math.max(0.5, Math.min(100, pNum(i, 'dailyDeltaPct', 4))) / 100;
      const compressedFull = base / comp;
      const dailyIncr = compressedFull * delta;
      // Full snapshots for monthly + initial anchor, incrementals for weekly/daily
      const totalGb = compressedFull * (1 + m + w * 0.25) + dailyIncr * d;
      const totalTb = totalGb / 1024;
      const monthlyB2Cost = totalTb * 6; // ~$6/TB B2/S3 IA reference
      return {
        rows: [
          mkRow('Total GFS Storage Footprint', `${fmtDec(totalTb, 2)} TB (${fmtDec(totalGb, 0)} GB)`, true, 'positive'),
          mkRow('Total Restore Points Retained', `${d + w + m} snapshots`),
          mkRow('Est. Cloud Archive Cost (@ $6/TB/mo)', fmtCurr(monthlyB2Cost)),
        ],
        warnings: totalTb > 50 ? ['Archive >50 TB—confirm incremental forever block deduplication to avoid storing full monthly blobs.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'Error Budget Burn Rate Calculator'),
    name: 'Error Budget Burn Rate Calculator',
    sector: 'IT',
    shortDescription: 'Translate 99.9% / 99.99% SLO availability targets into remaining monthly error budget minutes and burn speed.',
    usageNote: 'Enter SLO % target (99.9 / 99.95 / 99.99), outage minutes consumed so far this month, and days elapsed.',
    benchmarkLabel: 'Monthly Error Budget Left (%)',
    defaultFloor: 0,
    defaultCeiling: 100,
    checklistItems: [
      'Freeze risky feature deployments automatically when error budget drops < 10%',
      'Configure multi-window multi-burn-rate alerts (1h 14.4x & 6h 6x) per Google SRE',
      'Separate planned DNS/SSL errors from genuine backend 5xx SLO unavailability',
      'Conduct blameless postmortems whenever an incident consumes >20% monthly budget',
      'Reconcile vendor cloud status page maintenance windows against user SLA',
    ],
    templateBody: (org, owner, period) =>
      `# SRE Error Budget Governance — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Allowed Monthly Downtime = 43,200 min × (1 - SLO% / 100)\n- Policy: Auto-freeze non-reliability releases if burn rate > 2.0x.`,
    fields: [
      numField('sloPct', 'Monthly Availability SLO Target (%)', '99.95', '0.01'),
      numField('usedMin', 'Downtime Consumed Month-to-Date (Min)', '14', '0'),
      numField('daysElapsed', 'Days Elapsed in 30-Day Window', '15', '1'),
    ],
    compute: (i) => {
      const slo = Math.max(90, Math.min(99.9999, pNum(i, 'sloPct', 99.95)));
      const used = Math.max(0, pNum(i, 'usedMin', 14));
      const days = Math.max(1, Math.min(30, pNum(i, 'daysElapsed', 15)));
      const totalBudgetMin = 43200 * (1 - slo / 100);
      const remMin = totalBudgetMin - used;
      const leftPct = totalBudgetMin > 0 ? Math.max(0, (remMin / totalBudgetMin) * 100) : 0;
      const expectedUsed = totalBudgetMin * (days / 30);
      const burnRate = expectedUsed > 0 ? used / expectedUsed : 0;
      return {
        rows: [
          mkRow('Remaining Error Budget', `${fmtDec(remMin, 2)} mins (${fmtPctVal(leftPct)})`, true, remMin < 0 ? 'danger' : leftPct < 25 ? 'warning' : 'positive'),
          mkRow('Total Monthly SLO Downtime Allowance', `${fmtDec(totalBudgetMin, 2)} mins`),
          mkRow('Current Period Burn Rate', `${fmtDec(burnRate, 2)}x nominal`, true),
        ],
        warnings: remMin <= 0 ? ['SLO Error Budget exhausted—enforce deployment freeze until reliability engineering catches up!'] : burnRate > 1.5 ? [`High error budget burn rate (${fmtDec(burnRate, 2)}x)—monitor error logs tightly.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'UPS Battery Runtime & Load VA Sizer'),
    name: 'UPS Battery Runtime & Load VA Sizer',
    sector: 'IT',
    shortDescription: 'Estimate server rack UPS battery backup runtime in minutes cleanly from Watt draw, Volt-Ampere, and Ah bank.',
    usageNote: 'Enter equipment total Watt load, UPS battery pack Voltage (V) × Amp-Hours (Ah), and inverter efficiency.',
    benchmarkLabel: 'Estimated UPS Runtime (Min)',
    defaultFloor: 5,
    defaultCeiling: 240,
    checklistItems: [
      'Keep sustained UPS load <= 70%–80% VA capacity for hardware longevity',
      'Trigger NUT / apcupsd graceful hypervisor shutdown when battery hits 25%',
      'Account for Peukert lead-acid high-discharge loss (~80% usable capacity)',
      'Replace sealed AGM VRLA batteries proactively every 3–5 years',
      'Include top-of-rack switch, ONT fiber router, and NAS inside total Watt budget',
    ],
    templateBody: (org, owner, period) =>
      `# Server Rack UPS Runtime Sizing — ${org}\nOwner: ${owner} | Period: ${period}\n- Approx Runtime (min) = (Battery Wh × Efficiency × Peukert 0.8) / Watt Load × 60.`,
    fields: [
      numField('watts', 'Connected Equipment Draw (Watts)', '650', '10'),
      numField('volt', 'Battery Bank Nominal Voltage (V)', '48', '12'),
      numField('ah', 'Battery Capacity (Ah)', '18', '1'),
      numField('effPct', 'Inverter Efficiency (%)', '88'),
    ],
    compute: (i) => {
      const w = Math.max(10, pNum(i, 'watts', 650));
      const v = Math.max(12, pNum(i, 'volt', 48));
      const ah = Math.max(1, pNum(i, 'ah', 18));
      const eff = Math.max(50, Math.min(98, pNum(i, 'effPct', 88))) / 100;
      const wattHrs = v * ah;
      const usableWh = wattHrs * eff * 0.8; // Peukert discharge factor
      const runtimeMin = (usableWh / w) * 60;
      const minVa = Math.ceil((w / 0.7) * 1.25);
      return {
        rows: [
          mkRow('Estimated Backup Runtime at Load', `${fmtDec(runtimeMin, 1)} mins`, true, runtimeMin < 10 ? 'warning' : 'positive'),
          mkRow('Recommended Minimum UPS VA Rating', `${minVa} VA`, true),
          mkRow('Usable Stored Energy', `${fmtDec(usableWh, 0)} Wh (of ${wattHrs} Wh raw)`),
        ],
        warnings: runtimeMin < 8 ? ['Short runtime (<8 mins)—verify NUT/OS graceful shutdown finishes within 5 mins or add EBM battery pack.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'DNS TTL Propagation Window Helper'),
    name: 'DNS TTL Propagation Window Helper',
    sector: 'IT',
    shortDescription: 'Plan pre-migration DNS record TTL lowering timeline so cutovers propagate smoothly without stale cache outages.',
    usageNote: 'Enter current DNS record TTL (seconds), target cutover window TTL (e.g. 60s), and migration launch offset.',
    benchmarkLabel: 'Required Pre-Lowering Lead Time',
    defaultFloor: 1,
    defaultCeiling: 168,
    checklistItems: [
      'Lower production DNS record TTL (e.g. 86400s -> 60s) >= 24h BEFORE cutover',
      'Verify authoritative nameservers & resolver cache expiry with dig @1.1.1.1',
      'Ensure dual-stack A/AAAA and CNAME records update atomically together',
      'Pre-provision TLS certificates on destination origin prior to DNS flip',
      'Restore steady-state TTL (300s–3600s) once post-cutover health checks pass',
    ],
    templateBody: (org, owner, period) =>
      `# Zero-Downtime DNS Cutover Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Drop TTL at T minus Old_TTL (minimum 1× old TTL safety wait before switching IP).`,
    fields: [
      numField('oldTtlSec', 'Current Production TTL (Seconds)', '14400', '30'),
      numField('newTtlSec', 'Cutover Target TTL (Seconds)', '60', '30'),
      numField('safetyFactor', 'Resolver Cache Margin Multiplier', '1.25', '1'),
    ],
    compute: (i) => {
      const oldS = Math.max(30, pNum(i, 'oldTtlSec', 14400));
      const newS = Math.max(30, pNum(i, 'newTtlSec', 60));
      const mult = Math.max(1, pNum(i, 'safetyFactor', 1.25));
      const preDropHrs = (oldS * mult) / 3600;
      const flipWaitMin = (newS * mult) / 60;
      return {
        rows: [
          mkRow('Lower Old TTL Ahead of Cutover By', `${fmtDec(preDropHrs, 2)} hrs (${fmtDec(oldS * mult / 60, 0)} mins)`, true, 'positive'),
          mkRow('Max Stale Client Cache After Final Flip', `${fmtDec(flipWaitMin, 1)} mins`, true),
          mkRow('Cache Expiry Speedup', `${fmtDec(oldS / newS, 0)}x faster propagation`),
        ],
        warnings: oldS > 3600 ? [`Old TTL (${oldS}s) exceeds 1 hour—be sure to drop TTL at least ${fmtDec(preDropHrs, 1)}h prior to IP flip.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'IPv6 /64 Subnet Allocation Planner'),
    name: 'IPv6 /64 Subnet Allocation Planner',
    sector: 'IT',
    shortDescription: 'Calculate exact /64 LAN blocks available cleanly from an ISP/cloud /48, /56, or /60 IPv6 prefix.',
    usageNote: 'Select allocated IPv6 prefix length and subnet boundary size to verify VLAN capacity and nibble alignment.',
    benchmarkLabel: 'Available /64 VLAN Subnets',
    defaultFloor: 1,
    defaultCeiling: 65536,
    checklistItems: [
      'Always allocate standard /64 prefixes to end LANs so SLAAC works properly',
      'Size customer/office allocations at nibble boundaries (/48, /52, /56, /60)',
      'Reserve dedicated /64 ranges cleanly per VLAN, DMZ, Kubernetes pod, and VPN',
      'Configure stateful DHCPv6 or SLAAC RDNSS alongside firewall egress ACLs',
      'Document prefix ownership in IPAM without NAT/PAT translation workarounds',
    ],
    templateBody: (org, owner, period) =>
      `# IPv6 Subnet Prefix Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Never subnet smaller than /64 on client LANs; /48 yields 65,536 /64s, /56 yields 256 /64s.`,
    fields: [
      selField('parentPrefix', 'Allocated Parent Prefix Length', '56', [
        { value: '48', label: '/48 (Enterprise / Site Standard)' },
        { value: '52', label: '/52 (Mid Regional Nibble Block)' },
        { value: '56', label: '/56 (Small Office / Home Fiber)' },
        { value: '60', label: '/60 (Minimal Multi-VLAN)' },
      ]),
      numField('neededVlans', 'Required /64 Subnets / VLANs', '24', '1'),
    ],
    compute: (i) => {
      const pfx = Math.max(32, Math.min(64, pNum(i, 'parentPrefix', 56)));
      const req = Math.max(1, pNum(i, 'neededVlans', 24));
      const hostBits = 64 - pfx;
      const total64s = Math.pow(2, hostBits);
      const utilPct = (req / total64s) * 100;
      const nibbleAligned = pfx % 4 === 0 ? 'Yes (Clean Hex Nibble Boundary)' : 'No (Bitwise Split)';
      return {
        rows: [
          mkRow('Total /64 LAN Subnets Available', `${fmtDec(total64s, 0)} /64 subnets`, true, req <= total64s ? 'positive' : 'danger'),
          mkRow('Requested Subnet Utilization', fmtPctVal(Math.min(100, utilPct)), true),
          mkRow('Hex Nibble Alignment', nibbleAligned),
        ],
        warnings: req > total64s ? [`Need ${req} VLANs but /${pfx} only yields ${total64s} /64 blocks—request a /${Math.max(48, pfx - 4)} prefix.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'Database Connection Pool Sizer'),
    name: 'Database Connection Pool Sizer',
    sector: 'IT',
    shortDescription: 'Size optimal PostgreSQL active connection pool limits cleanly from CPU core count and worker pods.',
    usageNote: 'Apply the HikariCP / PostgreSQL core-spindle heuristic across DB cores, worker replicas, and pooler slots.',
    benchmarkLabel: 'Optimal Active DB Connections',
    defaultFloor: 4,
    defaultCeiling: 500,
    checklistItems: [
      'Avoid oversized direct pools (>100 active Postgres backends thrash context switching)',
      'Front high-replica serverless/micro-pod tiers with PgBouncer transaction pooling',
      'Set statement_timeout & idle_in_transaction_session_timeout defensively',
      'Leave >= 5–10 reserved slots for migrations, superuser debug, and monitoring',
      'Benchmark p99 query queue wait times under realistic peak load tests',
    ],
    templateBody: (org, owner, period) =>
      `# Postgres Connection Pool Formula — ${org}\nOwner: ${owner} | Period: ${period}\n- Optimal Backend Rule: Connections ≈ (CPU Cores × 2) + Effective Storage Spindles\n- Guardrail: Per-App Pod Pool = Total Safe Conns / App Replicas.`,
    fields: [
      numField('dbCores', 'Database Primary vCPU Cores', '8', '1'),
      numField('appPods', 'Web / Worker Application Replicas', '16', '1'),
      numField('reserved', 'Admin + Monitoring Reserved Slots', '10', '2'),
    ],
    compute: (i) => {
      const cores = Math.max(1, pNum(i, 'dbCores', 8));
      const pods = Math.max(1, pNum(i, 'appPods', 16));
      const res = Math.max(2, pNum(i, 'reserved', 10));
      const optimalTotal = cores * 2 + 4;
      const safeMaxTotal = Math.max(optimalTotal, cores * 6);
      const perPodMax = Math.max(1, Math.floor((safeMaxTotal - res) / pods));
      return {
        rows: [
          mkRow('Hikari Optimal Active Conns', `${optimalTotal} active connections`, true, 'positive'),
          mkRow('Safe Max App Pool Ceiling', `${safeMaxTotal - res} client slots (+${res} admin)`),
          mkRow('Max Direct Pool Size per App Pod', `${perPodMax} conns / pod`, true),
        ],
        warnings: perPodMax < 3 ? ['High pod-to-DB-core ratio—deploy PgBouncer transaction pooling instead of per-pod direct limits!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'Log Ingestion Daily GB Cost Check'),
    name: 'Log Ingestion Daily GB Cost Check',
    sector: 'IT',
    shortDescription: 'Project monthly SaaS observability ingest + retention spend from microservice daily log GB volume.',
    usageNote: 'Enter daily raw log GB across services, platform ingest rate $/GB, retention multiplier, and sample drop %.',
    benchmarkLabel: 'Monthly Observability Bill ($)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Drop noisy HTTP 200 health-check / ELB ping logs cleanly at collector edge',
      'Replace verbose debug JSON fields with compact structured key metrics',
      'Route compliance audit archives >14 days directly to cheap S3/R2 Glacier',
      'Enforce daily ingestion spike caps per namespace to stop runaway debug loops',
      'Tag logs by service owner for monthly FinOps showback accountability',
    ],
    templateBody: (org, owner, period) =>
      `# Observability Log Spend Budget — ${org}\nOwner: ${owner} | Period: ${period}\n- Monthly Bill = (Daily GB × (1 - Filter%) × 30 × Ingest$/GB) + Indexed Seat/Retention.`,
    fields: [
      numField('dailyGb', 'Raw Daily Log Volume (GB / day)', '120', '1'),
      numField('ingestPerGb', 'Platform Ingest Price ($ / GB)', '1.25', '0.1'),
      numField('retainCostMo', 'Indexed Retention Fee ($ / daily GB / mo)', '1.50', '0.1'),
      numField('dropPct', 'Edge Noise Filter Savings (%)', '25'),
    ],
    compute: (i) => {
      const gb = Math.max(0, pNum(i, 'dailyGb', 120));
      const rate = Math.max(0, pNum(i, 'ingestPerGb', 1.25));
      const ret = Math.max(0, pNum(i, 'retainCostMo', 1.5));
      const drop = Math.max(0, Math.min(95, pNum(i, 'dropPct', 25))) / 100;
      const rawBill = gb * 30 * rate + gb * ret;
      const netGb = gb * (1 - drop);
      const netBill = netGb * 30 * rate + netGb * ret;
      const savings = rawBill - netBill;
      return {
        rows: [
          mkRow('Net Monthly Observability Bill', fmtCurr(netBill), true, netBill > 5000 ? 'warning' : 'positive'),
          mkRow('Monthly Savings from Edge Filtering', fmtCurr(savings), true),
          mkRow('Unfiltered Gross Monthly Baseline', fmtCurr(rawBill)),
          mkRow('Filtered Monthly Ingest Volume', `${fmtDec(netGb * 30, 0)} GB / mo`),
        ],
        warnings: netBill > 8000 ? ['Log bill tops $8k/mo—evaluate Vector/OTel sampling or archiving cold logs to S3/R2.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'IOPS Throughput & Queue Depth Calc'),
    name: 'IOPS Throughput & Queue Depth Calc',
    sector: 'IT',
    shortDescription: 'Relate NVMe/SAN random IOPS, block size KB, MB/s bandwidth, and Little Law queue depth cleanly.',
    usageNote: 'Enter sustained IOPS target, average I/O block size (KB), and storage latency in milliseconds.',
    benchmarkLabel: 'Aggregate Throughput (MB/s)',
    defaultFloor: 1,
    defaultCeiling: 25000,
    checklistItems: [
      'Match block size cleanly to workload (8KB OLTP vs 64KB–1MB sequential)',
      'Verify NVMe PCIe lanes & EBS/cloud throughput caps are not throttled below IOPS',
      'Monitor p99 disk queue wait latency (<2ms NVMe, <10ms SSD cloud)',
      'Account for RAID 1/10/5 write amplification penalty on random write ratios',
      'Pre-warm cloud snapshots prior to synthetic latency stress benchmarks',
    ],
    templateBody: (org, owner, period) =>
      `# Storage IOPS & Bandwidth Sizing — ${org}\nOwner: ${owner} | Period: ${period}\n- Bandwidth (MB/s) = (IOPS × Block KB) / 1024\n- Required Queue Depth = IOPS × Latency (sec).`,
    fields: [
      numField('iops', 'Target Random IOPS', '16000', '100'),
      numField('blockKb', 'Average I/O Block Size (KB)', '16', '4'),
      numField('latencyMs', 'Measured Avg Storage Latency (ms)', '0.8', '0.1'),
    ],
    compute: (i) => {
      const iops = Math.max(1, pNum(i, 'iops', 16000));
      const blk = Math.max(1, pNum(i, 'blockKb', 16));
      const lat = Math.max(0.05, pNum(i, 'latencyMs', 0.8));
      const mbps = (iops * blk) / 1024;
      const gbps = (mbps * 8) / 1000;
      const queueDepth = iops * (lat / 1000);
      return {
        rows: [
          mkRow('Required Storage Bandwidth', `${fmtDec(mbps, 1)} MB/s (${fmtDec(gbps, 2)} Gbps)`, true, 'positive'),
          mkRow('Concurrency Queue Depth Needed', `${fmtDec(queueDepth, 1)} in-flight I/Os`, true),
          mkRow('Single-Queue Max IOPS @ Latency', `${fmtDec(1000 / lat, 0)} IOPS`),
        ],
        warnings: gbps > 10 ? ['Bandwidth exceeds 10 Gbps NIC link—provision multi-path or 25GbE fabric!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'SaaS Seat License Unused Waste Calc'),
    name: 'SaaS Seat License Unused Waste Calc',
    sector: 'IT',
    shortDescription: 'Quantify annual cloud SaaS budget recoverable by reclaiming dormant >60-day inactive user seats.',
    usageNote: 'Enter paid license count, inactive dormant seats, unit price/month, and IT reclamation turnaround.',
    benchmarkLabel: 'Reclaimable Annual Savings ($)',
    defaultFloor: 0,
    defaultCeiling: 500000,
    checklistItems: [
      'Sync SSO / SCIM deprovisioning instantly when employee offboarding fires',
      'Flag licenses with 0 logins over 45–60 days for automated manager ping',
      'Downgrade read-only viewers from full paid Creator/Admin tiers',
      'Right-size seat counts cleanly 45 days before annual auto-renewal notice',
      'Consolidate overlapping shadow SaaS apps under SSO app discovery audit',
    ],
    templateBody: (org, owner, period) =>
      `# SaaS License Optimization Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Savings = Dormant Seats × Monthly Rate × 12\n- Governance: Enforce 45-day SCIM inactivity auto-reclaim policy.`,
    fields: [
      numField('paidSeats', 'Total Contracted SaaS Seats', '240', '1'),
      numField('unusedSeats', 'Dormant Seats (>60 Days Inactive)', '44', '0'),
      numField('priceMo', 'Average Seat Cost ($ / month)', '38'),
    ],
    compute: (i) => {
      const paid = Math.max(1, pNum(i, 'paidSeats', 240));
      const unused = Math.max(0, Math.min(paid, pNum(i, 'unusedSeats', 44)));
      const price = Math.max(0, pNum(i, 'priceMo', 38));
      const wastePct = (unused / paid) * 100;
      const annualSave = unused * price * 12;
      const totalAnnualSpend = paid * price * 12;
      return {
        rows: [
          mkRow('Annual Reclaimable SaaS Savings', fmtCurr(annualSave), true, unused > 0 ? 'positive' : 'neutral'),
          mkRow('Dormant License Waste Ratio', fmtPctVal(wastePct), true, wastePct > 15 ? 'warning' : 'neutral'),
          mkRow('Total Annual Contract Spend', fmtCurr(totalAnnualSpend)),
        ],
        warnings: wastePct > 15 ? ['>15% of contracted seats sit idle—trigger automated Okta/SSO dormancy downgrade before renewal.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('IT', 'RTO vs RPO Disaster Recovery Cost'),
    name: 'RTO vs RPO Disaster Recovery Cost',
    sector: 'IT',
    shortDescription: 'Benchmark hourly production outage business loss against active-passive / active-active HA infrastructure spend.',
    usageNote: 'Enter business outage cost $/hour, expected annual outage hours, and annual HA redundancy premium.',
    benchmarkLabel: 'Net DR Risk ROI (%)',
    defaultFloor: -50,
    defaultCeiling: 1000,
    checklistItems: [
      'Measure revenue + SLA credits + idle engineering cost per outage hour',
      'Test regional failover runbooks cleanly quarterly under game-day drills',
      'Separate Tier-1 core checkout/auth RTO (<15m) from Tier-3 internal reporting',
      'Avoid multi-region active-active database latency overhead unless RTO < 60s requires it',
      'Verify async replication lag matches stated RPO minutes cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# DR Business Impact & ROI Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Annual Outage Risk Exposure = Cost/Hr × Historical Unplanned Downtime Hours.`,
    fields: [
      numField('outageHrCost', 'Outage Business Loss ($ / hour)', '12000'),
      numField('unplannedHrsYr', 'Expected Annual Unplanned Outage (Hrs)', '6', '0.5'),
      numField('haAvoidPct', 'Outage Risk Reduction via HA (%)', '85'),
      numField('haAnnualCost', 'Annual Multi-AZ / HA Infra Premium ($)', '32000'),
    ],
    compute: (i) => {
      const hrCost = Math.max(0, pNum(i, 'outageHrCost', 12000));
      const hrs = Math.max(0, pNum(i, 'unplannedHrsYr', 6));
      const avoid = Math.max(0, Math.min(100, pNum(i, 'haAvoidPct', 85))) / 100;
      const haSpend = Math.max(1, pNum(i, 'haAnnualCost', 32000));
      const grossExposure = hrCost * hrs;
      const riskSaved = grossExposure * avoid;
      const netBenefit = riskSaved - haSpend;
      const roiPct = (netBenefit / haSpend) * 100;
      return {
        rows: [
          mkRow('Net DR Investment ROI', fmtPctVal(roiPct), true, netBenefit >= 0 ? 'positive' : 'neutral'),
          mkRow('Avoided Annual Outage Loss', fmtCurr(riskSaved), true),
          mkRow('Net Benefit After HA Infra Cost', fmtCurr(netBenefit)),
          mkRow('Baseline Unprotected Outage Exposure', fmtCurr(grossExposure)),
        ],
        warnings: netBenefit < 0 ? ['HA premium exceeds modeled avoided downtime—consider warm standby/pilot-light to optimize RTO cost.'] : [],
      };
    },
  },

  // ==================== 18. CYBERSECURITY (10) ====================
  {
    id: slugifyTopic('Cybersecurity', 'ALE / SLE Cyber Risk Loss Model'),
    name: 'ALE / SLE Cyber Risk Loss Model',
    sector: 'Cybersecurity',
    shortDescription: 'Quantify Single Loss Expectancy (SLE) and Annualized Loss Expectancy (ALE) for security control ROI.',
    usageNote: 'Enter asset value, Exposure Factor (EF%), Annual Rate of Occurrence (ARO), and control mitigation cost.',
    benchmarkLabel: 'Annualized Loss Expectancy ($)',
    defaultFloor: 0,
    defaultCeiling: 1000000,
    checklistItems: [
      'Asset valuation reflects data breach legal, PR, and downtime recovery costs',
      'Exposure Factor (%) calibrated from realistic post-incident containment scope',
      'Annual Rate of Occurrence (ARO) anchored cleanly to threat intel telemetry',
      'Verify control annual cost sits comfortably below post-mitigation ALE reduction',
      'Review cyber insurance deductibles cleanly against Single Loss Expectancy (SLE)',
    ],
    templateBody: (org, owner, period) =>
      `# Quantitative Cyber Risk (ALE/SLE) — ${org}\nOwner: ${owner} | Period: ${period}\n- SLE = Asset Value × Exposure Factor%\n- ALE = SLE × Annualized Rate of Occurrence (ARO).`,
    fields: [
      numField('assetVal', 'Critical Asset / Breach Valuation ($)', '850000'),
      numField('efPct', 'Exposure Factor EF (% Damaged)', '35'),
      numField('aro', 'Annual Rate of Occurrence (ARO / yr)', '0.4', '0.05'),
      numField('controlCost', 'Annual Security Control Cost ($)', '45000'),
    ],
    compute: (i) => {
      const av = Math.max(0, pNum(i, 'assetVal', 850000));
      const ef = Math.max(0, Math.min(100, pNum(i, 'efPct', 35))) / 100;
      const aro = Math.max(0, pNum(i, 'aro', 0.4));
      const ctrl = Math.max(0, pNum(i, 'controlCost', 45000));
      const sle = av * ef;
      const ale = sle * aro;
      const netSafeguard = ale - ctrl;
      return {
        rows: [
          mkRow('Annualized Loss Expectancy (ALE)', fmtCurr(ale), true, ale > ctrl ? 'warning' : 'neutral'),
          mkRow('Single Loss Expectancy (SLE)', fmtCurr(sle), true),
          mkRow('Max Safeguard Value vs Control Cost', fmtCurr(netSafeguard)),
        ],
        warnings: netSafeguard > 0 ? ['Risk ALE exceeds proposed security control cost—control investment is strongly justified financially.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'CSP Header Directive Linter'),
    name: 'CSP Header Directive Linter',
    sector: 'Cybersecurity',
    shortDescription: 'Audit Content-Security-Policy header text locally for unsafe-inline, unsafe-eval, or wildcard script risks.',
    usageNote: 'Paste a Content-Security-Policy string to inspect directive count, high-risk XSS tokens, and security score.',
    benchmarkLabel: 'CSP Hardening Score (/100)',
    defaultFloor: 60,
    defaultCeiling: 100,
    checklistItems: [
      "Enforce script-src 'self' (or cryptographic nonces/hashes) without 'unsafe-inline'",
      "Eliminate 'unsafe-eval' and wide '*' wildcards inside script-src/object-src",
      "Lock object-src 'none' and base-uri 'self' to defeat injection gadgets",
      "Restrict frame-ancestors 'self' (or 'none') against clickjacking overlays",
      'Test strict policies cleanly via Content-Security-Policy-Report-Only first',
    ],
    templateBody: (org, owner, period) =>
      `# Hardened CSP Header Policy — ${org}\nOwner: ${owner} | Period: ${period}\ndefault-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'self';`,
    fields: [
      textField(
        'csp',
        'Content-Security-Policy Header String',
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'self'",
      ),
    ],
    compute: (i) => {
      const raw = (i.csp ?? '').trim();
      const lower = raw.toLowerCase();
      let score = 100;
      const issues: string[] = [];
      if (!lower.includes('default-src')) {
        score -= 25;
        issues.push('Missing default-src fallback directive');
      }
      if (/script-src[^;]*unsafe-inline/i.test(lower) || (!lower.includes('script-src') && /unsafe-inline/i.test(lower))) {
        score -= 30;
        issues.push("'unsafe-inline' weakens XSS script protection");
      }
      if (lower.includes('unsafe-eval')) {
        score -= 25;
        issues.push("'unsafe-eval' enables dynamic JS string execution");
      }
      if (/script-src[^;]*\*/i.test(lower)) {
        score -= 25;
        issues.push('Wildcard * in script-src permits untrusted hosts');
      }
      if (!lower.includes('object-src')) {
        score -= 10;
        issues.push("Consider explicit object-src 'none'");
      }
      if (!lower.includes('frame-ancestors')) {
        score -= 10;
        issues.push("Consider frame-ancestors 'self' for clickjacking defense");
      }
      const directives = raw ? raw.split(';').filter((s) => s.trim().length > 0).length : 0;
      score = Math.max(0, score);
      return {
        rows: [
          mkRow('CSP Hardening Score', `${score} / 100`, true, score >= 85 ? 'positive' : score >= 60 ? 'warning' : 'danger'),
          mkRow('Parsed Directives', `${directives} directives`),
          mkRow('Findings Summary', issues.length ? `${issues.length} hardening gaps` : 'Clean strict directives'),
        ],
        warnings: issues,
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'SOC Analyst Alert Fatigue Capacity'),
    name: 'SOC Analyst Alert Fatigue Capacity',
    sector: 'Cybersecurity',
    shortDescription: 'Model daily security alert inflow against SOC analyst MTTI triage minutes to uncover backlog overload.',
    usageNote: 'Enter daily SIEM alerts, average triage time (mins), active analyst shift headcount, and false-positive rate %.',
    benchmarkLabel: 'SOC Triage Load Ratio (%)',
    defaultFloor: 20,
    defaultCeiling: 90,
    checklistItems: [
      'Tune out noisy <30%-confidence informational SIEM rules into async dashboards',
      'Automate Tier-1 IP reputation & phishing URL enrichment inside SOAR',
      'Maintain >= 20% shift slack cleanly for deep incident threat hunting',
      'Measure False Positive Rate (FPR) weekly across highest-volume alert rules',
      'Enforce mandatory shift handoff escalation for unresolved high-severity cases',
    ],
    templateBody: (org, owner, period) =>
      `# SOC Alert Capacity Forecast — ${org}\nOwner: ${owner} | Period: ${period}\n- Guardrail: Keep sustained triage utilization <= 75% to protect MTTR during real incidents.`,
    fields: [
      numField('dailyAlerts', 'Incoming SIEM Alerts / Shift', '220', '1'),
      numField('mttiMin', 'Avg Investigation Time / Alert (Min)', '11', '1'),
      numField('analysts', 'On-Duty SOC Analysts / Shift', '4', '1'),
      numField('fpPct', 'Current False-Positive Noise (%)', '55'),
    ],
    compute: (i) => {
      const alerts = Math.max(1, pNum(i, 'dailyAlerts', 220));
      const mtti = Math.max(1, pNum(i, 'mttiMin', 11));
      const staff = Math.max(1, pNum(i, 'analysts', 4));
      const fp = Math.max(0, Math.min(95, pNum(i, 'fpPct', 55))) / 100;
      const reqMin = alerts * mtti;
      const availMin = staff * 7 * 60; // 7 net triage hrs/shift
      const loadPct = (reqMin / availMin) * 100;
      const overflowAlerts = Math.max(0, Math.round((reqMin - availMin) / mtti));
      const fpHoursWasted = (reqMin * fp) / 60;
      return {
        rows: [
          mkRow('SOC Triage Capacity Load', fmtPctVal(loadPct), true, loadPct > 95 ? 'danger' : loadPct > 80 ? 'warning' : 'positive'),
          mkRow('Unworked Overflow Alerts / Shift', `${overflowAlerts} backlog alerts`, true),
          mkRow('Analyst Hours Lost to False Positives', `${fmtDec(fpHoursWasted, 1)} hrs/shift`),
        ],
        warnings: loadPct > 90 ? [`Alert queue exceeds capacity (${fmtPctVal(loadPct)})—tune noisy false positives or add SOAR automation!`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'TLS Certificate Expiry Countdown'),
    name: 'TLS Certificate Expiry Countdown',
    sector: 'Cybersecurity',
    shortDescription: 'Calculate exact remaining days before X.509 SSL/TLS certificate expiration against automated renewal SLAs.',
    usageNote: 'Enter certificate expiration ISO date and current reference ISO date to inspect renewal window margins.',
    benchmarkLabel: 'Days Until TLS Expiry',
    defaultFloor: 14,
    defaultCeiling: 365,
    checklistItems: [
      'Automate ACME (Let’s Encrypt / Cloudflare Origin) renewal at 30 days remaining',
      'Trigger PagerDuty / Slack alert at T-21 days and P1 page at T-7 days',
      'Audit manual partner API mTLS client certificates in centralized inventory',
      'Verify full intermediate certificate chain matches updated root CA bundle',
      'Prepare for CA/B Forum shortening certificate validity lifetimes (<90–47 days)',
    ],
    templateBody: (org, owner, period) =>
      `# TLS Certificate Renewal SLA — ${org}\nOwner: ${owner} | Period: ${period}\n- Auto-Renew Trigger: T-30 days | Warning Alert: T-14 days | Critical Escalation: T-7 days.`,
    fields: [
      { key: 'todayDate', label: 'Current Reference Date', type: 'date', defaultValue: '2026-06-01' },
      { key: 'expiryDate', label: 'Certificate Valid-To Expiry Date', type: 'date', defaultValue: '2026-07-15' },
      numField('warnSlaDays', 'Alert SLA Threshold (Days)', '21', '1'),
    ],
    compute: (i) => {
      const t1 = Date.parse(`${i.todayDate || '2026-06-01'}T00:00:00Z`);
      const t2 = Date.parse(`${i.expiryDate || '2026-07-15'}T00:00:00Z`);
      const sla = Math.max(1, pNum(i, 'warnSlaDays', 21));
      const daysLeft = Number.isFinite(t1) && Number.isFinite(t2) ? Math.round((t2 - t1) / 86400000) : 0;
      const status = daysLeft <= 0 ? 'EXPIRED OUTAGE' : daysLeft <= 7 ? 'CRITICAL P1' : daysLeft <= sla ? 'RENEWAL SLA WARNING' : 'HEALTHY';
      return {
        rows: [
          mkRow('Remaining Certificate Validity', `${daysLeft} days (${status})`, true, daysLeft <= 7 ? 'danger' : daysLeft <= sla ? 'warning' : 'positive'),
          mkRow('Days Above Warning SLA', `${daysLeft - sla} days margin`),
        ],
        warnings: daysLeft <= sla ? [`Certificate inside ${sla}-day renewal threshold (${daysLeft} days left)—renew & reload edge proxy now.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'Symmetric Key Rotation Data Limit'),
    name: 'Symmetric Key Rotation Data Limit',
    sector: 'Cybersecurity',
    shortDescription: 'Check NIST SP 800-38D AES-GCM nonce/invocation bounds to plan cryptographic key rotation before collision risk.',
    usageNote: 'Select cipher mode (AES-256-GCM random vs counter nonce) and enter daily encrypted message volume.',
    benchmarkLabel: 'Days Until Mandatory Key Rotation',
    defaultFloor: 1,
    defaultCeiling: 3650,
    checklistItems: [
      'Enforce NIST SP 800-38D limit of <= 2^32 invocations for random 96-bit GCM nonces',
      'Prefer AES-GCM-SIV or XChaCha20-Poly1305 where nonce collision risk exists',
      'Automate envelope KMS data-encryption-key (DEK) rotation cleanly',
      'Store key-version ID metadata cleanly alongside ciphertext header bytes',
      'Never reuse static initialization vectors (IVs) under the same symmetric key',
    ],
    templateBody: (org, owner, period) =>
      `# Symmetric DEK Rotation Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- NIST SP 800-38D Random Nonce Safe Cap: 2^32 (~4.29B) encryptions per key.`,
    fields: [
      numField('dailyMsgs', 'Daily Encrypted Payloads / Key', '12000000', '1'),
      selField('mode', 'AEAD Nonce Construction', 'random96', [
        { value: 'random96', label: 'AES-GCM Random 96-bit Nonce (Limit 2^32)' },
        { value: 'counter96', label: 'AES-GCM Deterministic Counter (Limit 2^48)' },
      ]),
    ],
    compute: (i) => {
      const daily = Math.max(1, pNum(i, 'dailyMsgs', 12000000));
      const mode = i.mode || 'random96';
      const limit = mode === 'random96' ? Math.pow(2, 32) : Math.pow(2, 48);
      const safeDays = limit / daily;
      const rotateCapDays = Math.min(365, Math.floor(safeDays * 0.5)); // Rotate at 50% of crypto limit or max 1 yr
      return {
        rows: [
          mkRow('Theoretical NIST Invocation Limit', `${fmtDec(safeDays, 1)} days`, true, safeDays < 60 ? 'warning' : 'positive'),
          mkRow('Recommended Safe Rotation Cadence', `Every ${rotateCapDays} days`, true),
          mkRow('Max Allowed Invocations', mode === 'random96' ? '4.29 × 10⁹ (2³²)' : '2.81 × 10¹⁴ (2⁴⁸)'),
        ],
        warnings: safeDays < 90 ? ['High payload rate burns random-nonce limit quickly—switch to deterministic counter or XChaCha20!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'Phishing Click-Rate Risk Score'),
    name: 'Phishing Click-Rate Risk Score',
    sector: 'Cybersecurity',
    shortDescription: 'Benchmark simulated phishing link clicks and credential-entry failure rates across organization staff.',
    usageNote: 'Enter recipients tested, simulated link clickers, credential submitters, and positive reporter percentage.',
    benchmarkLabel: 'Overall Phishing Click Rate (%)',
    defaultFloor: 0,
    defaultCeiling: 15,
    checklistItems: [
      'Deploy FIDO2 / WebAuthn hardware passkeys to neutralize credential phishing',
      'Enroll repeat clickers automatically into bite-sized micro-training',
      'Celebrate one-click Outlook/Gmail "Report Phish" button reporter ratios',
      'Enforce strict DMARC p=reject + BIMI + external-sender banner tagging',
      'Run unannounced quarterly mixed pretext drills across Finance & Exec teams',
    ],
    templateBody: (org, owner, period) =>
      `# Security Awareness Phish Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- Industry Healthy Benchmark: <= 4% Click Rate and <= 1% Credential Entry.`,
    fields: [
      numField('sent', 'Total Simulation Emails Sent', '500', '1'),
      numField('clicked', 'Employees Who Clicked Link', '22', '0'),
      numField('submitted', 'Entered Credentials on Mock Form', '6', '0'),
      numField('reported', 'Reported Phish via Security Button', '190', '0'),
    ],
    compute: (i) => {
      const sent = Math.max(1, pNum(i, 'sent', 500));
      const click = Math.max(0, Math.min(sent, pNum(i, 'clicked', 22)));
      const sub = Math.max(0, Math.min(click, pNum(i, 'submitted', 6)));
      const rep = Math.max(0, Math.min(sent, pNum(i, 'reported', 190)));
      const clickPct = (click / sent) * 100;
      const credPct = (sub / sent) * 100;
      const repPct = (rep / sent) * 100;
      return {
        rows: [
          mkRow('Phishing Link Click Rate', fmtPctVal(clickPct), true, clickPct <= 4 ? 'positive' : clickPct <= 8 ? 'warning' : 'danger'),
          mkRow('Credential Compromised Rate', fmtPctVal(credPct), true, credPct > 1.5 ? 'danger' : 'neutral'),
          mkRow('Positive Report-to-Click Ratio', `${fmtDec(click > 0 ? rep / click : rep, 1)}x (${fmtPctVal(repPct)} reported)`),
        ],
        warnings: credPct > 1.5 ? ['Credential submission rate exceeds 1.5%—prioritize FIDO2 WebAuthn MFA rollout immediately.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'MITRE ATT&CK Coverage Gap Score'),
    name: 'MITRE ATT&CK Coverage Gap Score',
    sector: 'Cybersecurity',
    shortDescription: 'Calculate telemetry and automated alerting coverage percentage across prioritized threat techniques.',
    usageNote: 'Enter prioritized in-scope ATT&CK techniques, automated alert count, log-only visibility, and uncovered gaps.',
    benchmarkLabel: 'Active Alert Coverage (%)',
    defaultFloor: 40,
    defaultCeiling: 100,
    checklistItems: [
      'Map detections to top-tier ransomware & identity lateral-movement TTPs first',
      'Validate alert logic cleanly via Atomic Red Team purple-team tests',
      'Convert passive telemetry-only logs into actionable SOAR alerts on high risk',
      'Eliminate blind spots on cloud IAM control-plane & CI/CD runner logs',
      'Re-score coverage heatmap cleanly whenever new endpoints or clouds launch',
    ],
    templateBody: (org, owner, period) =>
      `# MITRE ATT&CK Detection Posture — ${org}\nOwner: ${owner} | Period: ${period}\n- Active Coverage = Alerted Techniques / Prioritized In-Scope Techniques.`,
    fields: [
      numField('totalTech', 'Prioritized ATT&CK Techniques', '65', '1'),
      numField('alerted', 'Techniques with Active SIEM Alert', '42', '0'),
      numField('telemetryOnly', 'Log Telemetry Only (No Alert)', '14', '0'),
    ],
    compute: (i) => {
      const total = Math.max(1, pNum(i, 'totalTech', 65));
      const al = Math.max(0, Math.min(total, pNum(i, 'alerted', 42)));
      const tel = Math.max(0, Math.min(total - al, pNum(i, 'telemetryOnly', 14)));
      const blind = Math.max(0, total - al - tel);
      const alertPct = (al / total) * 100;
      const visPct = ((al + tel) / total) * 100;
      return {
        rows: [
          mkRow('Active Alert Detection Coverage', fmtPctVal(alertPct), true, alertPct >= 75 ? 'positive' : 'warning'),
          mkRow('Total Telemetry Visibility (Alert + Log)', fmtPctVal(visPct), true),
          mkRow('Complete Telemetry Blind Spots', `${blind} techniques (${fmtPctVal((blind / total) * 100)})`),
        ],
        warnings: blind > 10 ? [`${blind} priority ATT&CK techniques have zero telemetry—close audit logging gaps cleanly.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'Bug Bounty Tier Payout Matrix'),
    name: 'Bug Bounty Tier Payout Matrix',
    sector: 'Cybersecurity',
    shortDescription: 'Budget annual Vulnerability Disclosure & Bug Bounty payout pools across P1 Critical through P4 Low tiers.',
    usageNote: 'Enter expected annual valid findings per severity tier and unit bounty payouts to reserve program funds.',
    benchmarkLabel: 'Projected Annual Payout Pool ($)',
    defaultFloor: 1000,
    defaultCeiling: 500000,
    checklistItems: [
      'Publish Safe Harbor & exact in-scope domains cleanly inside security.txt',
      'Pay on root cause + production impact, rejecting duplicate automated scanner spam',
      'Require clear PoC reproduction steps and remediation validation before payout',
      'Reserve discretionary 20% bonus pool for novel Auth/RCE chains',
      'Close confirmed P1 bugs in production within 24–72 hour hotfix SLA',
    ],
    templateBody: (org, owner, period) =>
      `# Bug Bounty Reward Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- P1 Critical: $5,000 | P2 High: $2,000 | P3 Medium: $600 | P4 Low: $150.`,
    fields: [
      numField('p1Count', 'Est. Annual P1 Critical Reports', '2', '0'),
      numField('p1Pay', 'P1 Critical Bounty ($)', '5000'),
      numField('p2Count', 'Est. Annual P2 High Reports', '6', '0'),
      numField('p2Pay', 'P2 High Bounty ($)', '2000'),
      numField('p3Count', 'Est. Annual P3 Medium Reports', '18', '0'),
      numField('p3Pay', 'P3 Medium Bounty ($)', '600'),
    ],
    compute: (i) => {
      const p1 = Math.max(0, pNum(i, 'p1Count', 2)) * Math.max(0, pNum(i, 'p1Pay', 5000));
      const p2 = Math.max(0, pNum(i, 'p2Count', 6)) * Math.max(0, pNum(i, 'p2Pay', 2000));
      const p3 = Math.max(0, pNum(i, 'p3Count', 18)) * Math.max(0, pNum(i, 'p3Pay', 600));
      const basePool = p1 + p2 + p3;
      const buffered = basePool * 1.2;
      return {
        rows: [
          mkRow('Projected Annual Bounty Spend', fmtCurr(basePool), true, 'positive'),
          mkRow('Recommended Budget (+20% Reserve)', fmtCurr(buffered), true),
          mkRow('P1 + P2 High-Severity Share', fmtCurr(p1 + p2)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'MFA Coverage Gap Exposure Calc'),
    name: 'MFA Coverage Gap Exposure Calc',
    sector: 'Cybersecurity',
    shortDescription: 'Estimate residual account takeover risk from legacy non-MFA accounts and weak SMS factors.',
    usageNote: 'Enter total identity accounts, hardware FIDO2 accounts, legacy non-MFA service accounts, and SMS-only users.',
    benchmarkLabel: 'Phishing-Resistant MFA (%)',
    defaultFloor: 50,
    defaultCeiling: 100,
    checklistItems: [
      'Migrate privileged admins, cloud root, and finance leads cleanly to FIDO2 keys',
      'Block legacy IMAP/POP/Basic-Auth protocols bypassing Conditional Access',
      'Convert human shared logins into SSO groups + short-lived workload tokens',
      'Replace SMS OTP cleanly with authenticator TOTP or passkeys',
      'Audit dormant non-MFA contractor accounts cleanly every 30 days',
    ],
    templateBody: (org, owner, period) =>
      `# Identity MFA Posture Review — ${org}\nOwner: ${owner} | Period: ${period}\n- Zero-Trust Target: 100% MFA Coverage, >= 80% Phishing-Resistant WebAuthn/Passkeys.`,
    fields: [
      numField('totalAccts', 'Total Active User / Admin Accounts', '320', '1'),
      numField('fidoAccts', 'Phishing-Resistant FIDO2 / Passkey', '180', '0'),
      numField('totpSms', 'Standard TOTP / Push / SMS MFA', '118', '0'),
    ],
    compute: (i) => {
      const tot = Math.max(1, pNum(i, 'totalAccts', 320));
      const fido = Math.max(0, Math.min(tot, pNum(i, 'fidoAccts', 180)));
      const std = Math.max(0, Math.min(tot - fido, pNum(i, 'totpSms', 118)));
      const unprot = Math.max(0, tot - fido - std);
      const anyMfaPct = ((fido + std) / tot) * 100;
      const fidoPct = (fido / tot) * 100;
      return {
        rows: [
          mkRow('Total MFA Coverage Rate', fmtPctVal(anyMfaPct), true, anyMfaPct === 100 ? 'positive' : 'warning'),
          mkRow('Phishing-Resistant FIDO2 Share', fmtPctVal(fidoPct), true),
          mkRow('Zero-MFA Exposed Accounts', `${unprot} accounts`, false, unprot > 0 ? 'danger' : 'positive'),
        ],
        warnings: unprot > 0 ? [`${unprot} accounts lack any MFA—enforce Conditional Access enrollment immediately.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Cybersecurity', 'Ransomware Backup Immutability Est'),
    name: 'Ransomware Backup Immutability Est',
    sector: 'Cybersecurity',
    shortDescription: 'Verify immutable Object-Lock snapshot retention cleanly exceeds realistic attacker dwell time.',
    usageNote: 'Enter WORM Object Lock immutability window days, estimated attacker dwell days, and isolated restore test hours.',
    benchmarkLabel: 'Immutability Safety Margin (Days)',
    defaultFloor: 14,
    defaultCeiling: 180,
    checklistItems: [
      'Enable S3 / B2 / R2 Object Lock in Compliance mode (cannot be shortened by root)',
      'Isolate backup IAM credentials cleanly from Active Directory domain admin',
      'Maintain immutable window comfortably > median attacker dwell time (>= 30d)',
      'Store encrypted break-glass KMS recovery keys cleanly offline',
      'Rehearse full bare-metal / DB clean-room restoration every quarter',
    ],
    templateBody: (org, owner, period) =>
      `# Immutable Backup Dwell Guardrail — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: WORM Lock Window >= Expected Dwell Days + Detection & Forensics Buffer (Min 30d).`,
    fields: [
      numField('wormDays', 'WORM Object-Lock Retention (Days)', '45', '1'),
      numField('dwellDays', 'Assumed Worst-Case Dwell Time (Days)', '21', '1'),
      numField('forensicBuffer', 'Clean-Room Forensics Buffer (Days)', '10', '1'),
    ],
    compute: (i) => {
      const worm = Math.max(1, pNum(i, 'wormDays', 45));
      const dwell = Math.max(1, pNum(i, 'dwellDays', 21));
      const buf = Math.max(0, pNum(i, 'forensicBuffer', 10));
      const safeMargin = worm - (dwell + buf);
      return {
        rows: [
          mkRow('Clean Recovery Safety Margin', `${safeMargin} days`, true, safeMargin >= 7 ? 'positive' : safeMargin >= 0 ? 'warning' : 'danger'),
          mkRow('Min Recommended Object Lock', `${dwell + buf} days`),
          mkRow('Configured Immutable Window', `${worm} days`),
        ],
        warnings: safeMargin < 0 ? [`WORM retention (${worm}d) falls short of dwell + forensics buffer (${dwell + buf}d)—extend Object Lock!`] : [],
      };
    },
  },

  // ==================== 19. AI (10) ====================
  {
    id: slugifyTopic('AI', 'Vector Embedding Storage & RAM Sizer'),
    name: 'Vector Embedding Storage & RAM Sizer',
    sector: 'AI',
    shortDescription: 'Calculate raw FP32 / Int8 quantized vector size and HNSW index RAM for N embeddings across dimensions.',
    usageNote: 'Enter vector count, embedding dimensions (768/1536/3072), quantization format, and HNSW M graph overhead.',
    benchmarkLabel: 'Estimated Index RAM (GB)',
    defaultFloor: 0.1,
    defaultCeiling: 512,
    checklistItems: [
      'Compare FP32 vs Scalar Int8 (4x smaller) or Binary quantization recall trade-offs',
      'Include HNSW graph adjacency overhead (~1.35x–1.5x raw vector bytes)',
      'Leave +25% host RAM headroom cleanly above peak vector index size',
      'Store full chunk text payloads in disk/object store instead of pinned RAM',
      'Filter tenant metadata cleanly via indexed payload attributes',
    ],
    templateBody: (org, owner, period) =>
      `# Vector Database RAM Sizer — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Raw Bytes = Vectors × Dims × BytesPerDim × 1.45 (HNSW Graph + Metadata Overhead).`,
    fields: [
      numField('vectors', 'Total Vector Embeddings (Count)', '2500000', '1000'),
      selField('dims', 'Embedding Model Dimensions', '1536', [
        { value: '768', label: '768 dims (Open/BERT/Nomic)' },
        { value: '1536', label: '1536 dims (text-embedding-3-small)' },
        { value: '3072', label: '3072 dims (text-embedding-3-large)' },
      ]),
      selField('bytesPerDim', 'Vector Precision / Quantization', '4', [
        { value: '4', label: 'FP32 (4 bytes/dim — Full Precision)' },
        { value: '2', label: 'FP16 (2 bytes/dim — Half Precision)' },
        { value: '1', label: 'Int8 Scalar Quantization (1 byte/dim)' },
      ]),
    ],
    compute: (i) => {
      const vecs = Math.max(100, pNum(i, 'vectors', 2500000));
      const dims = Math.max(64, pNum(i, 'dims', 1536));
      const bpd = Math.max(1, pNum(i, 'bytesPerDim', 4));
      const rawGb = (vecs * dims * bpd) / (1024 ** 3);
      const hnswRamGb = rawGb * 1.45;
      const int8RamGb = ((vecs * dims * 1) / (1024 ** 3)) * 1.45;
      return {
        rows: [
          mkRow('Estimated HNSW Memory Required', `${fmtDec(hnswRamGb, 2)} GB RAM`, true, 'positive'),
          mkRow('Raw Vector Payload Size', `${fmtDec(rawGb, 2)} GB`),
          mkRow('Same Corpus @ Int8 Quantized', `${fmtDec(int8RamGb, 2)} GB RAM`),
        ],
        warnings: hnswRamGb > 64 ? ['Index exceeds 64 GB RAM—consider Int8 scalar quantization or disk-backed IVF/PQ sharding.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'RAG Chunk Count & Overlap Planner'),
    name: 'RAG Chunk Count & Overlap Planner',
    sector: 'AI',
    shortDescription: 'Estimate document corpus chunk count, embedding ingestion tokens, and overlap multiplier overhead.',
    usageNote: 'Enter document word count, target chunk size in tokens (~400–800), and sliding overlap tokens (~10–20%).',
    benchmarkLabel: 'Total Generated RAG Chunks',
    defaultFloor: 1,
    defaultCeiling: 10000000,
    checklistItems: [
      'Chunk along semantic Markdown headings/paragraphs ahead of hard token cuts',
      'Keep sliding overlap between 10%–20% so boundary facts stay recoverable',
      'Prepend document title + section breadcrumbs to every chunk before embedding',
      'Track re-indexing token cost cleanly when source docs refresh daily',
      'Evaluate retrieval Recall@5 cleanly before increasing chunk granularity',
    ],
    templateBody: (org, owner, period) =>
      `# RAG Corpus Chunking Spec — ${org}\nOwner: ${owner} | Period: ${period}\n- Stride = Chunk Tokens - Overlap Tokens | Approx Words -> Tokens ≈ Words × 1.33.`,
    fields: [
      numField('words', 'Total Corpus Words', '1500000', '100'),
      numField('chunkTok', 'Target Chunk Size (Tokens)', '512', '64'),
      numField('overlapTok', 'Chunk Overlap (Tokens)', '64', '0'),
      numField('embedPerM', 'Embedding Price ($ / 1M Tokens)', '0.02', '0.01'),
    ],
    compute: (i) => {
      const words = Math.max(10, pNum(i, 'words', 1500000));
      const chunk = Math.max(32, pNum(i, 'chunkTok', 512));
      const ov = Math.max(0, Math.min(chunk - 16, pNum(i, 'overlapTok', 64)));
      const priceM = Math.max(0, pNum(i, 'embedPerM', 0.02));
      const rawTok = words * 1.33;
      const stride = chunk - ov;
      const chunks = Math.ceil(rawTok / stride);
      const billedTokens = chunks * chunk;
      const ingestCost = (billedTokens / 1_000_000) * priceM;
      return {
        rows: [
          mkRow('Estimated Total RAG Chunks', `${fmtDec(chunks, 0)} chunks`, true, 'positive'),
          mkRow('Effective Tokens to Embed', `${fmtDec(billedTokens / 1_000_000, 2)}M tokens`, true),
          mkRow('One-Time Embedding API Cost', fmtCurr(ingestCost)),
          mkRow('Overlap Token Multiplier', fmtPctVal(((billedTokens - rawTok) / rawTok) * 100)),
        ],
        warnings: ov / chunk > 0.35 ? ['Overlap exceeds 35% of chunk size—trim overlap to 10%–20% to cut duplicate vector noise.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Batch API 50% Discount Cost Saver'),
    name: 'Batch API 50% Discount Cost Saver',
    sector: 'AI',
    shortDescription: 'Compare synchronous real-time inference spend cleanly against asynchronous 24-hour Batch API 50% savings.',
    usageNote: 'Enter eligible monthly prompt volume, average input/output tokens, real-time tariffs, and batch share %.',
    benchmarkLabel: 'Monthly Batch Cost Savings ($)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Route night-time enrichment, labeling, evals, and summarization to Batch API',
      'Keep user-facing synchronous chat/copilot turns cleanly on real-time endpoints',
      'Respect provider per-batch JSONL file size and queue SLA limits (24h window)',
      'Idempotently track custom_id keys cleanly across async batch output files',
      'Stack prompt caching where supported ahead of batch submissions',
    ],
    templateBody: (org, owner, period) =>
      `# Async Batch API FinOps Savings — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Asynchronous Batch Jobs earn 50% token discount on major LLM APIs.`,
    fields: [
      numField('monthlyJobs', 'Eligible Monthly Inference Requests', '250000', '100'),
      numField('inTok', 'Avg Input Tokens / Request', '1800', '10'),
      numField('outTok', 'Avg Output Tokens / Request', '350', '10'),
      numField('inPriceM', 'Realtime Input Rate ($ / 1M)', '1.25'),
      numField('outPriceM', 'Realtime Output Rate ($ / 1M)', '5.00'),
    ],
    compute: (i) => {
      const n = Math.max(0, pNum(i, 'monthlyJobs', 250000));
      const inT = Math.max(0, pNum(i, 'inTok', 1800));
      const outT = Math.max(0, pNum(i, 'outTok', 350));
      const inP = Math.max(0, pNum(i, 'inPriceM', 1.25));
      const outP = Math.max(0, pNum(i, 'outPriceM', 5.0));
      const realtimeCost = n * ((inT / 1e6) * inP + (outT / 1e6) * outP);
      const batchCost = realtimeCost * 0.5;
      return {
        rows: [
          mkRow('Monthly Savings via Batch API (50%)', fmtCurr(realtimeCost - batchCost), true, 'positive'),
          mkRow('Batch Monthly Invoice', fmtCurr(batchCost), true),
          mkRow('Sync Realtime Baseline Cost', fmtCurr(realtimeCost)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Audio Transcription Minute Cost Calc'),
    name: 'Audio Transcription Minute Cost Calc',
    sector: 'AI',
    shortDescription: 'Forecast monthly Speech-to-Text (Whisper / ASR) API bills from call-center or podcast audio minutes.',
    usageNote: 'Enter monthly audio hours, per-minute ASR rate ($/min), and optional VAD silence-trimming savings %.',
    benchmarkLabel: 'Monthly ASR Spend ($)',
    defaultFloor: 0,
    defaultCeiling: 50000,
    checklistItems: [
      'Trim silence/dead-air via WebRTC VAD before streaming uploads to ASR APIs',
      'Compress PCM WAV files cleanly into 64kbps Opus/MP3 to cut upload bandwidth',
      'Compare managed cloud API rate cleanly against self-hosted Whisper on GPU',
      'Track diarization & translation add-on surcharges separately',
      'Enforce per-user audio duration limits cleanly on client upload forms',
    ],
    templateBody: (org, owner, period) =>
      `# Speech-to-Text ASR Monthly Forecast — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Bill = Audio Hours × 60 × (1 - SilenceTrim%) × Rate/Min.`,
    fields: [
      numField('audioHrsMo', 'Monthly Audio Processed (Hours)', '650', '1'),
      numField('ratePerMin', 'ASR Rate ($ / Minute)', '0.006', '0.001'),
      numField('vadTrimPct', 'VAD Silence / Dead-Air Trimmed (%)', '18'),
    ],
    compute: (i) => {
      const hrs = Math.max(0, pNum(i, 'audioHrsMo', 650));
      const rate = Math.max(0, pNum(i, 'ratePerMin', 0.006));
      const trim = Math.max(0, Math.min(80, pNum(i, 'vadTrimPct', 18))) / 100;
      const rawMin = hrs * 60;
      const netMin = rawMin * (1 - trim);
      const netCost = netMin * rate;
      const costPerAudioHr = rate * 60 * (1 - trim);
      return {
        rows: [
          mkRow('Estimated Monthly ASR Cost', fmtCurr(netCost), true, 'positive'),
          mkRow('Effective Rate / Audio Hour', fmtCurr(costPerAudioHr)),
          mkRow('Minutes Saved via VAD Trimming', `${fmtDec(rawMin - netMin, 0)} mins`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Image Generation Credit Burn Calc'),
    name: 'Image Generation Credit Burn Calc',
    sector: 'AI',
    shortDescription: 'Model monthly AI image synthesis API spend cleanly across standard 1024px vs. HD tier volumes.',
    usageNote: 'Enter active users, images generated per user/month, retry/variant multiplier, and unit generation cost.',
    benchmarkLabel: 'Monthly Image API Bill ($)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Generate 4 lightweight low-res drafts first before rendering expensive HD upscales',
      'Cache prompt-seed outputs cleanly in CDN/R2 storage to prevent duplicate renders',
      'Set clear per-tier monthly generation credit caps inside user subscriptions',
      'Monitor abuse / automated prompt-bot bursts cleanly via rate limiters',
      'Verify commercial licensing rights across selected base image checkpoints',
    ],
    templateBody: (org, owner, period) =>
      `# AI Image Synthesis Unit Economics — ${org}\nOwner: ${owner} | Period: ${period}\n- Monthly Bill = Active Creators × Renders/User × Variant Multiplier × Cost/Image.`,
    fields: [
      numField('users', 'Active Monthly Creators', '1500', '1'),
      numField('promptsPerUser', 'Prompt Runs / User / Month', '12', '1'),
      numField('variantsPerRun', 'Images Generated per Run', '2', '1'),
      numField('costPerImg', 'Average Cost / Image Render ($)', '0.035', '0.005'),
    ],
    compute: (i) => {
      const u = Math.max(0, pNum(i, 'users', 1500));
      const runs = Math.max(0, pNum(i, 'promptsPerUser', 12));
      const vars = Math.max(1, pNum(i, 'variantsPerRun', 2));
      const cpi = Math.max(0, pNum(i, 'costPerImg', 0.035));
      const totalImgs = u * runs * vars;
      const totalCost = totalImgs * cpi;
      const costPerActiveUser = u > 0 ? totalCost / u : 0;
      return {
        rows: [
          mkRow('Monthly Image Inference Cost', fmtCurr(totalCost), true, 'positive'),
          mkRow('Monthly Cost per Active Creator', fmtCurr(costPerActiveUser), true),
          mkRow('Total Images Rendered / Month', `${fmtDec(totalImgs, 0)} images`),
        ],
        warnings: costPerActiveUser > 2.5 ? ['Per-user image spend >$2.50/mo—bundle into tiered credit packs to protect SaaS gross margin.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Model Throughput Tokens/Sec SLA'),
    name: 'Model Throughput Tokens/Sec SLA',
    sector: 'AI',
    shortDescription: 'Calculate cluster token/sec demand and max concurrent streaming chats before TTFT latency degrades.',
    usageNote: 'Enter peak concurrent active chat streams, target reading pace tokens/sec, and average cluster TPS capacity.',
    benchmarkLabel: 'Cluster Throughput Load (%)',
    defaultFloor: 10,
    defaultCeiling: 95,
    checklistItems: [
      'Target streaming UX at >= 25–40 tokens/sec/user (exceeds human reading pace)',
      'Monitor Time-to-First-Token (TTFT) separately from inter-token decode latency',
      'Enable continuous batching (vLLM / TensorRT-LLM) for concurrent throughput scaling',
      'Keep cluster utilization <= 75% at peak so prefill spikes do not stall streams',
      'Route fast classification / extraction prompts cleanly to smaller SLA-isolated pools',
    ],
    templateBody: (org, owner, period) =>
      `# LLM Cluster Streaming SLA Sizer — ${org}\nOwner: ${owner} | Period: ${period}\n- Required Cluster TPS = Concurrent Streams × Target Per-User Stream TPS.`,
    fields: [
      numField('concUsers', 'Peak Concurrent Streaming Users', '32', '1'),
      numField('userTps', 'Target Output Speed / Stream (Tok/s)', '35', '1'),
      numField('clusterTps', 'Node Aggregate Decode Capacity (Tok/s)', '1400', '10'),
    ],
    compute: (i) => {
      const users = Math.max(1, pNum(i, 'concUsers', 32));
      const uTps = Math.max(5, pNum(i, 'userTps', 35));
      const capTps = Math.max(10, pNum(i, 'clusterTps', 1400));
      const reqTps = users * uTps;
      const loadPct = (reqTps / capTps) * 100;
      const maxUsers = Math.floor(capTps / uTps);
      return {
        rows: [
          mkRow('Cluster Throughput Load', fmtPctVal(loadPct), true, loadPct > 85 ? 'warning' : 'positive'),
          mkRow('Max Concurrent Streams @ Target TPS', `${maxUsers} users`, true),
          mkRow('Aggregate Token Demand / Sec', `${fmtDec(reqTps, 0)} tok/s`),
        ],
        warnings: loadPct > 85 ? ['Cluster approaching >85% decode saturation—scale GPU replicas to prevent TTFT queuing jitter!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'LoRA Fine-Tuning Dataset Cost Est'),
    name: 'LoRA Fine-Tuning Dataset Cost Est',
    sector: 'AI',
    shortDescription: 'Estimate multi-epoch training token volume and fine-tuning API or rented GPU budget before starting jobs.',
    usageNote: 'Enter curated training example count, avg tokens/example, training epochs, and training tariff per 1M tokens.',
    benchmarkLabel: 'Estimated Training Job Cost ($)',
    defaultFloor: 1,
    defaultCeiling: 10000,
    checklistItems: [
      'Validate 100% training JSONL examples strictly match chat template formatting',
      'Deduplicate synthetic repetitions and split a strict 10% held-out eval set',
      'Start with 1–3 epochs cleanly to avoid overfitting & catastrophic forgetting',
      'Compare LoRA fine-tuning ROI vs. few-shot prompt + RAG baseline first',
      'Pin exact base checkpoint version and log adapter validation loss curves',
    ],
    templateBody: (org, owner, period) =>
      `# Fine-Tuning Training Cost Estimate — ${org}\nOwner: ${owner} | Period: ${period}\n- Billed Training Tokens = Training Examples × Avg Tokens/Example × Epochs.`,
    fields: [
      numField('examples', 'Curated Dataset Examples (Rows)', '8000', '10'),
      numField('tokPerEx', 'Avg Tokens per Training Example', '650', '10'),
      numField('epochs', 'Training Epochs', '3', '1'),
      numField('pricePerM', 'Fine-Tuning Token Rate ($ / 1M Tok)', '3.00', '0.1'),
    ],
    compute: (i) => {
      const ex = Math.max(1, pNum(i, 'examples', 8000));
      const tpe = Math.max(10, pNum(i, 'tokPerEx', 650));
      const ep = Math.max(1, pNum(i, 'epochs', 3));
      const price = Math.max(0, pNum(i, 'pricePerM', 3.0));
      const totalTokens = ex * tpe * ep;
      const cost = (totalTokens / 1_000_000) * price;
      return {
        rows: [
          mkRow('Estimated Fine-Tuning Run Cost', fmtCurr(cost), true, 'positive'),
          mkRow('Total Training Tokens Processed', `${fmtDec(totalTokens / 1_000_000, 2)}M tokens`, true),
          mkRow('Tokens per Single Epoch', `${fmtDec((ex * tpe) / 1_000_000, 2)}M tokens`),
        ],
        warnings: ep > 5 ? ['>5 epochs on small/mid corpora frequently overfits—watch validation loss closely after Epoch 3.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Semantic Cache Hit-Rate Savings'),
    name: 'Semantic Cache Hit-Rate Savings',
    sector: 'AI',
    shortDescription: 'Model monthly LLM API cost reduction and latency speedup from semantic / exact prompt cache hits.',
    usageNote: 'Enter baseline uncached monthly LLM spend, expected cache hit rate % (20%–55%), and vector lookup cost.',
    benchmarkLabel: 'Monthly Net Cache Savings ($)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Normalize whitespace, case, and user boilerplate before hashing/embedding queries',
      'Require strict cosine similarity >= 0.94–0.97 before returning cached semantic answers',
      'Scope cache keys cleanly per tenant/permission tier to prevent ACL data leaks',
      'Set sensible TTL expiration rules on time-sensitive or RAG-backed queries',
      'Monitor semantic false-hit feedback cleanly in observability traces',
    ],
    templateBody: (org, owner, period) =>
      `# Semantic LLM Cache ROI — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Savings = (Uncached Monthly Bill × Cache Hit%) - Vector Cache Infra Cost.`,
    fields: [
      numField('monthlyBill', 'Baseline Uncached Monthly LLM Bill ($)', '8500'),
      numField('hitRatePct', 'Measured Semantic Cache Hit Rate (%)', '32'),
      numField('cacheInfraMo', 'Redis / Vector Cache Infra Cost ($ / mo)', '180'),
    ],
    compute: (i) => {
      const bill = Math.max(0, pNum(i, 'monthlyBill', 8500));
      const hit = Math.max(0, Math.min(90, pNum(i, 'hitRatePct', 32))) / 100;
      const infra = Math.max(0, pNum(i, 'cacheInfraMo', 180));
      const grossSaved = bill * hit;
      const netSaved = grossSaved - infra;
      const newTotal = bill - grossSaved + infra;
      return {
        rows: [
          mkRow('Net Monthly Cost Savings', fmtCurr(netSaved), true, netSaved > 0 ? 'positive' : 'warning'),
          mkRow('Post-Cache Total Monthly Spend', fmtCurr(newTotal), true),
          mkRow('Effective Blended Bill Reduction', fmtPctVal(bill > 0 ? (netSaved / bill) * 100 : 0)),
        ],
        warnings: netSaved <= 0 ? ['Cache infra exceeds saved LLM spend at current volume/hit-rate—optimize hit ratio or defer cache tier.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Agent Tool-Call Loop Cost Ceiling'),
    name: 'Agent Tool-Call Loop Cost Ceiling',
    sector: 'AI',
    shortDescription: 'Cap worst-case autonomous agent spend across multi-turn ReAct tool iterations and growing context history.',
    usageNote: 'Enter initial prompt tokens, tool observation tokens appended/step, max steps allowed, and model token prices.',
    benchmarkLabel: 'Worst-Case Agent Run Cost ($)',
    defaultFloor: 0.01,
    defaultCeiling: 25,
    checklistItems: [
      'Enforce hard max_steps circuit breaker cleanly (e.g. 8–12 tool steps)',
      'Truncate oversized API/DOM tool outputs ahead of appending into context history',
      'Use smaller router/grader models inside repetitive reflection loops',
      'Detect repeated identical failing tool-calls immediately and break loop',
      'Log per-run cumulative token spend cleanly onto trace billing metadata',
    ],
    templateBody: (org, owner, period) =>
      `# Autonomous Agent Loop Cost Guardrail — ${org}\nOwner: ${owner} | Period: ${period}\n- Note: Multi-step context grows quadratically O(N²) without history pruning!`,
    fields: [
      numField('basePromptTok', 'Initial System + User Prompt (Tokens)', '2500', '100'),
      numField('stepAddTok', 'Tool Observation Added / Step (Tokens)', '1200', '50'),
      numField('outPerStep', 'Reasoning + Tool Call Output / Step', '250', '20'),
      numField('maxSteps', 'Hard Max Tool Loop Steps', '10', '1'),
      numField('inPriceM', 'Input Rate ($ / 1M Tok)', '2.50'),
      numField('outPriceM', 'Output Rate ($ / 1M Tok)', '10.00'),
    ],
    compute: (i) => {
      const base = Math.max(0, pNum(i, 'basePromptTok', 2500));
      const add = Math.max(0, pNum(i, 'stepAddTok', 1200));
      const outS = Math.max(10, pNum(i, 'outPerStep', 250));
      const steps = Math.max(1, Math.min(50, Math.round(pNum(i, 'maxSteps', 10))));
      const inP = Math.max(0, pNum(i, 'inPriceM', 2.5));
      const outP = Math.max(0, pNum(i, 'outPriceM', 10.0));
      let cumIn = 0;
      for (let s = 0; s < steps; s++) {
        cumIn += base + s * (add + outS);
      }
      const cumOut = steps * outS;
      const maxCost = (cumIn / 1e6) * inP + (cumOut / 1e6) * outP;
      return {
        rows: [
          mkRow('Worst-Case Single Run Cost Ceiling', fmtCurr(maxCost, '$', 4), true, maxCost > 1.0 ? 'warning' : 'positive'),
          mkRow('Cumulative Input Tokens Across Steps', `${fmtDec(cumIn, 0)} tokens`),
          mkRow('Final Step Context Size', `${fmtDec(base + (steps - 1) * (add + outS), 0)} tokens`),
        ],
        warnings: maxCost > 0.75 ? ['Quadratic history growth pushes max loop >$0.75/run—prune old tool outputs or cap max_steps lower.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('AI', 'Synthetic Eval Dataset Grading Cost'),
    name: 'Synthetic Eval Dataset Grading Cost',
    sector: 'AI',
    shortDescription: 'Budget LLM-as-a-judge CI evaluation suite runs across golden test cases, rubric metrics, and release cadence.',
    usageNote: 'Enter golden eval test cases, rubric judge calls/case, monthly CI runs, and judge model token cost.',
    benchmarkLabel: 'Monthly CI Eval Spend ($)',
    defaultFloor: 0,
    defaultCeiling: 10000,
    checklistItems: [
      'Run deterministic code/regex unit checks first before invoking LLM judges',
      'Pin exact judge model snapshot + temperature=0 for reproducible eval scores',
      'Split fast smoke suite (50 cases / PR) from full nightly regression (500+ cases)',
      'Calibrate automated LLM judge scores cleanly against human golden labels',
      'Track eval cost alongside prompt regression pass-rate in release dashboard',
    ],
    templateBody: (org, owner, period) =>
      `# CI Prompt Eval Budgeting — ${org}\nOwner: ${owner} | Period: ${period}\n- Monthly Bill = Test Cases × Metrics/Case × Runs/Mo × Tokens × Judge Rate.`,
    fields: [
      numField('cases', 'Golden Eval Test Cases', '300', '1'),
      numField('judgesPerCase', 'Judge Rubric Metrics / Case', '3', '1'),
      numField('runsMo', 'CI Eval Runs / Month', '40', '1'),
      numField('tokPerJudge', 'Total Tokens per Judge Call (In+Out)', '1600', '100'),
      numField('blendedPriceM', 'Blended Judge Rate ($ / 1M Tok)', '2.00'),
    ],
    compute: (i) => {
      const cases = Math.max(1, pNum(i, 'cases', 300));
      const judges = Math.max(1, pNum(i, 'judgesPerCase', 3));
      const runs = Math.max(1, pNum(i, 'runsMo', 40));
      const tok = Math.max(50, pNum(i, 'tokPerJudge', 1600));
      const rate = Math.max(0, pNum(i, 'blendedPriceM', 2.0));
      const callsMo = cases * judges * runs;
      const totalCost = ((callsMo * tok) / 1e6) * rate;
      const costPerRun = totalCost / runs;
      return {
        rows: [
          mkRow('Monthly CI Eval Budget', fmtCurr(totalCost), true, 'positive'),
          mkRow('Cost per Full Suite Run', fmtCurr(costPerRun), true),
          mkRow('Total Monthly Judge Evaluations', `${fmtDec(callsMo, 0)} calls`),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 20. OPERATIONS (10) ====================
  {
    id: slugifyTopic('Operations', 'Takt Time Customer Pace Calculator'),
    name: 'Takt Time Customer Pace Calculator',
    sector: 'Operations',
    shortDescription: 'Divide net available plant production seconds cleanly by customer unit demand to set assembly line pace.',
    usageNote: 'Enter shift minutes, planned breaks/meetings downtime, and daily customer unit demand.',
    benchmarkLabel: 'Required Takt Time (Sec / Unit)',
    defaultFloor: 5,
    defaultCeiling: 3600,
    checklistItems: [
      'Subtract scheduled breaks, cleanups, and standup huddles cleanly from available shift time',
      'Balance every workstation cycle time cleanly <= 90% of Takt Time',
      'Recalculate Takt whenever weekly customer order schedules shift >10%',
      'Eliminate batch queuing delays cleanly across upstream feeder cells',
      'Display visual live Takt vs. actual unit counter cleanly at bottleneck gate',
    ],
    templateBody: (org, owner, period) =>
      `# Lean Production Takt Pace — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Takt Time = Net Available Operating Seconds / Customer Demand Units.`,
    fields: [
      numField('shiftMin', 'Gross Shift Duration (Minutes)', '480', '10'),
      numField('plannedBreakMin', 'Planned Breaks + Standup (Minutes)', '45', '0'),
      numField('demandUnits', 'Daily Shift Customer Demand (Units)', '360', '1'),
      numField('actualCycleSec', 'Current Bottleneck Cycle Time (Sec)', '65', '1'),
    ],
    compute: (i) => {
      const shift = Math.max(10, pNum(i, 'shiftMin', 480));
      const brk = Math.max(0, Math.min(shift - 1, pNum(i, 'plannedBreakMin', 45)));
      const dem = Math.max(1, pNum(i, 'demandUnits', 360));
      const cyc = Math.max(1, pNum(i, 'actualCycleSec', 65));
      const netSec = (shift - brk) * 60;
      const takt = netSec / dem;
      const gap = takt - cyc;
      const maxUnits = Math.floor(netSec / cyc);
      return {
        rows: [
          mkRow('Required Takt Time Pace', `${fmtDec(takt, 1)} sec / unit`, true, gap >= 0 ? 'positive' : 'danger'),
          mkRow('Max Daily Output @ Current Cycle', `${maxUnits} units/shift (Demand ${dem})`, true),
          mkRow('Net Available Operating Seconds', `${fmtDec(netSec, 0)} sec`),
        ],
        warnings: cyc > takt ? [`Bottleneck cycle (${cyc}s) exceeds Takt (${fmtDec(takt, 1)}s)—cannot hit demand without overtime or line rebalance!`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Six Sigma DPMO & Sigma Level Calc'),
    name: 'Six Sigma DPMO & Sigma Level Calc',
    sector: 'Operations',
    shortDescription: 'Convert quality defects, inspected units, and defect opportunities cleanly into DPMO, yield %, and Sigma level.',
    usageNote: 'Enter total inspected units, opportunities per unit, and observed total defects (uses 1.5σ shift standard).',
    benchmarkLabel: 'Process Sigma Level (σ)',
    defaultFloor: 2.0,
    defaultCeiling: 6.0,
    checklistItems: [
      'Define clear objective CTQ (Critical-to-Quality) defect criteria per opportunity',
      'Confirm opportunities per unit do not artificially dilute true DPMO scores',
      'Track First-Pass Yield (FPY) separately from post-rework final inspection',
      'Deploy Poka-Yoke error-proofing fixtures on stations below 4.0 Sigma',
      'Recalculate DPMO monthly across stable 30-day SPC control sample sizes',
    ],
    templateBody: (org, owner, period) =>
      `# Six Sigma DPMO Quality Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: DPMO = (Defects / (Units × Opportunities)) × 1,000,000\n- Standard 6σ Target: <= 3.4 DPMO.`,
    fields: [
      numField('units', 'Total Units Inspected', '10000', '1'),
      numField('opps', 'Defect Opportunities per Unit', '5', '1'),
      numField('defects', 'Total Observed Defects', '42', '0'),
    ],
    compute: (i) => {
      const units = Math.max(1, pNum(i, 'units', 10000));
      const opps = Math.max(1, pNum(i, 'opps', 5));
      const def = Math.max(0, pNum(i, 'defects', 42));
      const totalOpps = units * opps;
      const dpmo = (def / totalOpps) * 1_000_000;
      const yieldPct = Math.max(0, (1 - def / totalOpps) * 100);
      // Accurate rational inverse-normal approximation + 1.5 sigma shift
      const p = Math.min(0.9999999, Math.max(1e-7, 1 - def / totalOpps));
      let sigma = 6.0;
      if (def === 0) {
        sigma = 6.0;
      } else {
        const q = 1 - p;
        const t = Math.sqrt(-2 * Math.log(Math.min(p, q)));
        const z = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
        sigma = (p >= 0.5 ? z : -z) + 1.5;
      }
      return {
        rows: [
          mkRow('Estimated Process Sigma Level', `${fmtDec(sigma, 2)} σ`, true, sigma >= 4.5 ? 'positive' : sigma >= 3.5 ? 'neutral' : 'warning'),
          mkRow('Defects Per Million Opportunities (DPMO)', fmtDec(dpmo, 1), true),
          mkRow('Opportunity Yield Rate', fmtPctVal(yieldPct)),
        ],
        warnings: sigma < 3.5 ? ['Process below 3.5 Sigma (>22,700 DPMO)—prioritize DMAIC root-cause investigation.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Erlang-C Call Center Staffing Sizer'),
    name: 'Erlang-C Call Center Staffing Sizer',
    sector: 'Operations',
    shortDescription: 'Estimate required support agents cleanly to meet 80/20 speed-of-answer SLAs with Erlang-C queuing math.',
    usageNote: 'Enter hourly call arrivals, Average Handle Time (seconds), target answer SLA seconds, and shrinkage %.',
    benchmarkLabel: 'Required Seated Agents',
    defaultFloor: 1,
    defaultCeiling: 500,
    checklistItems: [
      'Apply realistic shrinkage factor (25%–32% breaks, coaching, PTO, training)',
      'Track peak 30-minute intraday traffic intervals instead of flat 8h averages',
      'Monitor Erlang-C occupancy keeping <= 85% to prevent agent burnout',
      'Separate complex Tier-2 callbacks from fast Tier-1 password/status calls',
      'Deflect repetitive tier-0 FAQs cleanly via self-serve status tools',
    ],
    templateBody: (org, owner, period) =>
      `# Support Queue Erlang-C Sizer — ${org}\nOwner: ${owner} | Period: ${period}\n- Traffic Intensity (Erlangs) = (Calls/Hr × AHT Sec) / 3600\n- Headcount = Seated Agents / (1 - Shrinkage%).`,
    fields: [
      numField('callsHr', 'Peak Interval Calls per Hour', '180', '1'),
      numField('ahtSec', 'Average Handle Time AHT (Sec)', '260', '10'),
      numField('targetSec', 'Target Speed-of-Answer SLA (Sec)', '20', '5'),
      numField('shrinkPct', 'Agent Shrinkage Factor (%)', '28'),
    ],
    compute: (i) => {
      const calls = Math.max(1, pNum(i, 'callsHr', 180));
      const aht = Math.max(10, pNum(i, 'ahtSec', 260));
      const tgtSec = Math.max(5, pNum(i, 'targetSec', 20));
      const shrink = Math.max(0, Math.min(60, pNum(i, 'shrinkPct', 28))) / 100;
      const erlangs = (calls * aht) / 3600;
      const arrivalRate = calls / 3600;
      // Find smallest N > erlangs achieving >= 80% answered within targetSec using exact Erlang-C recurrence
      let n = Math.max(1, Math.floor(erlangs) + 1);
      let sl = 0;
      for (let guard = 0; guard < 400; guard++) {
        // Compute Erlang-B iteratively to avoid factorial overflow, then Erlang-C
        let invB = 1;
        for (let k = 1; k <= n; k++) {
          invB = 1 + (k / erlangs) * invB;
        }
        const b = 1 / invB;
        const ec = (n * b) / (n - erlangs * (1 - b));
        sl = 1 - ec * Math.exp(-((n - erlangs) * (tgtSec / aht)));
        if (sl >= 0.8 || n - erlangs > 80) break;
        n++;
      }
      const rostered = Math.ceil(n / (1 - shrink));
      const occ = (erlangs / n) * 100;
      return {
        rows: [
          mkRow('Required Active Seated Agents (>=80% SLA)', `${n} seated agents`, true, 'positive'),
          mkRow('Total Rostered FTE Incl. Shrinkage', `${rostered} rostered staff`, true),
          mkRow('Traffic Load / Agent Occupancy', `${fmtDec(erlangs, 2)} Erlangs · ${fmtPctVal(occ)} occ`),
          mkRow(`Predicted SLA within ${tgtSec}s`, fmtPctVal(sl * 100)),
        ],
        warnings: occ > 88 ? ['Agent occupancy >88% risks rapid burnout and SLA cliff on tiny volume spikes.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Shift Handover Roster Coverage Grid'),
    name: 'Shift Handover Roster Coverage Grid',
    sector: 'Operations',
    shortDescription: 'Verify total continuous weekly 168-hour shift coverage headcount factoring PTO, holidays, and relief pools.',
    usageNote: 'Enter required simultaneous 24/7 seats, net annual worked hours per FTE (after PTO), and overtime buffer.',
    benchmarkLabel: 'Minimum 24/7 FTEs Needed',
    defaultFloor: 4,
    defaultCeiling: 200,
    checklistItems: [
      'Embed 15-minute overlapping shift handover logs at each 8h/12h rotation',
      'Factor public holidays, sick days, and annual PTO (~1,760–1,840 net hrs/FTE)',
      'Limit consecutive night-shift rotations cleanly for fatigue safety',
      'Maintain cross-trained float relief operator for unscheduled call-outs',
      'Audit overtime hours monthly against hiring an additional full-time operator',
    ],
    templateBody: (org, owner, period) =>
      `# 24/7 Continuous Shift Roster Sizer — ${org}\nOwner: ${owner} | Period: ${period}\n- Annual Coverage Hours Needed = Simultaneous Seats × 8,760 hrs/yr\n- Required FTEs = Annual Seat Hours / Net Productive Hours per FTE.`,
    fields: [
      numField('seats', 'Simultaneous On-Duty Seats (24/7)', '3', '1'),
      numField('netHrsFte', 'Net Worked Hours / FTE / Year (after PTO)', '1820', '100'),
      numField('reliefBufferPct', 'Training & Absence Relief Margin (%)', '8'),
    ],
    compute: (i) => {
      const seats = Math.max(1, pNum(i, 'seats', 3));
      const netFteHrs = Math.max(500, pNum(i, 'netHrsFte', 1820));
      const buf = Math.max(0, Math.min(40, pNum(i, 'reliefBufferPct', 8))) / 100;
      const annualReqHrs = seats * 8760;
      const baseFtes = annualReqHrs / netFteHrs;
      const totalFtes = Math.ceil(baseFtes * (1 + buf));
      const ftesPerSeat = totalFtes / seats;
      return {
        rows: [
          mkRow('Minimum Total 24/7 FTE Headcount', `${totalFtes} FTEs`, true, 'positive'),
          mkRow('FTE Multiplier per Always-On Seat', `${fmtDec(ftesPerSeat, 2)}x FTE / seat`, true),
          mkRow('Annual Continuous Coverage Hours', `${fmtDec(annualReqHrs, 0)} hrs/yr`),
        ],
        warnings: ftesPerSeat < 4.5 ? ['Under 4.5 FTEs per 24/7 seat typically strains night/weekend schedules with chronic overtime.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'SLA Penalty Exposure Estimator'),
    name: 'SLA Penalty Exposure Estimator',
    sector: 'Operations',
    shortDescription: 'Calculate B2B customer service-credit liability across tiered monthly SaaS/logistics SLA breaches.',
    usageNote: 'Enter covered Monthly Recurring Revenue (MRR), measured monthly uptime %, and SLA credit refund tier %.',
    benchmarkLabel: 'Contractual SLA Credit ($)',
    defaultFloor: 0,
    defaultCeiling: 250000,
    checklistItems: [
      'Explicitly exempt scheduled vendor maintenance windows with 72h notice',
      'Require formal written credit claim filing within 30 days of incident',
      'Apply service credits strictly as future invoice offsets rather than cash refunds',
      'Track breach exposure per enterprise cohort ahead of quarterly financial close',
      'Trigger engineering reliability prioritization whenever credits top 5% MRR',
    ],
    templateBody: (org, owner, period) =>
      `# Enterprise SLA Credit Exposure — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard B2B Tiers: <99.9% = 10% Credit | <99.0% = 25% Credit | <95.0% = 50% Credit.`,
    fields: [
      numField('coveredMrr', 'SLA-Covered Enterprise MRR ($)', '180000'),
      numField('actualUptime', 'Measured Monthly Availability (%)', '99.45', '0.01'),
      numField('sloTarget', 'Committed Uptime SLA (%)', '99.90', '0.01'),
    ],
    compute: (i) => {
      const mrr = Math.max(0, pNum(i, 'coveredMrr', 180000));
      const act = Math.max(0, Math.min(100, pNum(i, 'actualUptime', 99.45)));
      const tgt = Math.max(90, Math.min(99.999, pNum(i, 'sloTarget', 99.9)));
      let creditPct = 0;
      if (act < tgt) {
        if (act < 95.0) creditPct = 50;
        else if (act < 99.0) creditPct = 25;
        else creditPct = 10;
      }
      const liability = mrr * (creditPct / 100);
      const outageMins = 43200 * (1 - act / 100);
      return {
        rows: [
          mkRow('Applicable SLA Credit Tier', `${creditPct}% of Affected MRR`, true, creditPct > 0 ? 'warning' : 'positive'),
          mkRow('Estimated Service Credit Liability', fmtCurr(liability), true),
          mkRow('Implied Monthly Outage Minutes', `${fmtDec(outageMins, 1)} mins`),
        ],
        warnings: creditPct > 0 ? [`Uptime (${act}%) missed committed SLA (${tgt}%)—prepare ${creditPct}% invoice credit offset reserve.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Mean Time Between Failures (MTBF)'),
    name: 'Mean Time Between Failures (MTBF)',
    sector: 'Operations',
    shortDescription: 'Calculate equipment reliability MTBF, Mean Time To Repair (MTTR), and steady-state operational availability.',
    usageNote: 'Enter total scheduled operating hours, failure breakdown count, and cumulative emergency repair hours.',
    benchmarkLabel: 'Equipment MTBF (Hours)',
    defaultFloor: 20,
    defaultCeiling: 10000,
    checklistItems: [
      'Separate unplanned reactive breakdowns strictly from scheduled PM checks',
      'Track MTTR repair handoff, parts lookup, and wrench time independently',
      'Keep critical spare bearings/belts/PSU inventory on site for top bottlenecks',
      'Apply predictive vibration/thermal monitoring where MTBF trends downward',
      'Verify inherent reliability availability = MTBF / (MTBF + MTTR)',
    ],
    templateBody: (org, owner, period) =>
      `# Reliability MTBF & MTTR Report — ${org}\nOwner: ${owner} | Period: ${period}\n- MTBF = Net Operating Time / Failure Count | MTTR = Total Repair Downtime / Failure Count.`,
    fields: [
      numField('schedHrs', 'Total Scheduled Fleet/Machine Hours', '2160', '1'),
      numField('failures', 'Unplanned Failure Breakdowns', '6', '1'),
      numField('repairHrs', 'Total Breakdown Repair Hours', '19.5', '0.5'),
    ],
    compute: (i) => {
      const sched = Math.max(1, pNum(i, 'schedHrs', 2160));
      const fails = Math.max(1, pNum(i, 'failures', 6));
      const rep = Math.max(0, Math.min(sched - 1, pNum(i, 'repairHrs', 19.5)));
      const upHrs = sched - rep;
      const mtbf = upHrs / fails;
      const mttr = rep / fails;
      const avail = (mtbf / (mtbf + mttr)) * 100;
      return {
        rows: [
          mkRow('Mean Time Between Failures (MTBF)', `${fmtDec(mtbf, 1)} hrs`, true, avail >= 98 ? 'positive' : 'neutral'),
          mkRow('Mean Time To Repair (MTTR)', `${fmtDec(mttr, 2)} hrs`, true),
          mkRow('Inherent Reliability Availability', fmtPctVal(avail)),
        ],
        warnings: avail < 95 ? ['Equipment availability fell below 95%—audit top failure codes and spare-part staging lag.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Bottleneck Line Balancing Efficiency'),
    name: 'Bottleneck Line Balancing Efficiency',
    sector: 'Operations',
    shortDescription: 'Compute multi-station assembly line balance efficiency and idle balance-loss percentage cleanly.',
    usageNote: 'Enter total sum of station task times, workstation count, and current slowest bottleneck cycle time.',
    benchmarkLabel: 'Line Balance Efficiency (%)',
    defaultFloor: 65,
    defaultCeiling: 100,
    checklistItems: [
      'Break large tasks cleanly into smaller elemental work elements ahead of balancing',
      'Reallocate tasks smoothly from the bottleneck workstation to under-utilized neighbors',
      'Target Line Balance Efficiency >= 85% across stable paced lines',
      'Avoid pacing upstream stations faster than bottleneck capacity (creates WIP piles)',
      'Time-study updated station steps cleanly whenever product revisions roll out',
    ],
    templateBody: (org, owner, period) =>
      `# Assembly Line Balance Efficiency — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Efficiency = Sum(Station Work Content) / (Workstations × Bottleneck Cycle Time).`,
    fields: [
      numField('sumWorkSec', 'Sum of All Task Cycle Times (Sec)', '380', '1'),
      numField('stations', 'Active Line Workstations', '6', '1'),
      numField('bottleneckSec', 'Slowest Bottleneck Station Time (Sec)', '78', '1'),
    ],
    compute: (i) => {
      const sumW = Math.max(1, pNum(i, 'sumWorkSec', 380));
      const st = Math.max(1, pNum(i, 'stations', 6));
      const bNeck = Math.max(1, pNum(i, 'bottleneckSec', 78));
      const maxAllocated = st * bNeck;
      const effPct = Math.min(100, (sumW / maxAllocated) * 100);
      const balanceLoss = Math.max(0, 100 - effPct);
      const theoreticalMinStations = Math.ceil(sumW / bNeck);
      return {
        rows: [
          mkRow('Line Balance Efficiency', fmtPctVal(effPct), true, effPct >= 85 ? 'positive' : effPct >= 70 ? 'neutral' : 'warning'),
          mkRow('Idle Line Balance Loss %', fmtPctVal(balanceLoss), true),
          mkRow('Theoretical Minimum Stations', `${theoreticalMinStations} stations (currently ${st})`),
        ],
        warnings: balanceLoss > 25 ? ['>25% idle labor balance loss—split bottleneck steps or consolidate under-loaded stations.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Fleet EV vs Diesel Total Cost/Km'),
    name: 'Fleet EV vs Diesel Total Cost/Km',
    sector: 'Operations',
    shortDescription: 'Compare electricity kWh/km + maintenance against diesel liter/km operating costs across delivery fleets.',
    usageNote: 'Enter annual fleet km per vehicle, diesel consumption & fuel price, EV kWh/100km & tariff, and TCO capex delta.',
    benchmarkLabel: 'Annual EV OpEx Savings / Van ($)',
    defaultFloor: 0,
    defaultCeiling: 30000,
    checklistItems: [
      'Compare commercial depot off-peak EV charging rates vs. public DC fast chargers',
      'Verify real-world laden winter range comfortably covers longest route + 25% buffer',
      'Factor lower EV brake/oil/transmission maintenance savings (~40%–50% vs. ICE)',
      'Evaluate EV purchase tax credits and clean-zone city toll exemptions',
      'Check depot transformer electrical capacity ahead of multi-charger deployment',
    ],
    templateBody: (org, owner, period) =>
      `# Commercial Fleet EV vs Diesel TCO — ${org}\nOwner: ${owner} | Period: ${period}\n- Compares: Annual Fuel + Maintenance vs EV Charging + Reduced EV Maint + Capex Differential.`,
    fields: [
      numField('annualKm', 'Annual Driving Distance / Van (km)', '38000', '100'),
      numField('dieselL100', 'Diesel Burn (Liters / 100 km)', '11.5', '0.5'),
      numField('dieselPriceL', 'Diesel Price ($ / Liter)', '1.45', '0.05'),
      numField('evKwh100', 'EV Consumption (kWh / 100 km)', '29', '1'),
      numField('elecRateKwh', 'Depot Electricity Rate ($ / kWh)', '0.14', '0.01'),
      numField('capexPremium', 'Upfront Net EV Price Premium ($)', '14000'),
    ],
    compute: (i) => {
      const km = Math.max(100, pNum(i, 'annualKm', 38000));
      const dL = Math.max(1, pNum(i, 'dieselL100', 11.5));
      const dP = Math.max(0, pNum(i, 'dieselPriceL', 1.45));
      const eKwh = Math.max(1, pNum(i, 'evKwh100', 29));
      const eP = Math.max(0, pNum(i, 'elecRateKwh', 0.14));
      const capex = Math.max(0, pNum(i, 'capexPremium', 14000));
      const dieselFuel = (km / 100) * dL * dP;
      const evPower = (km / 100) * eKwh * eP;
      const maintSavings = km * 0.035; // ~3.5 cents/km maint advantage on ICE wear parts
      const annualOpSavings = dieselFuel - evPower + maintSavings;
      const paybackYrs = annualOpSavings > 0 ? capex / annualOpSavings : 99;
      return {
        rows: [
          mkRow('Annual Energy + Maint Savings / Van', fmtCurr(annualOpSavings), true, annualOpSavings > 2500 ? 'positive' : 'neutral'),
          mkRow('Upfront EV Premium Payback', `${fmtDec(paybackYrs, 1)} years`, true),
          mkRow('Annual Fuel vs Electricity Spend', `${fmtCurr(dieselFuel)} Diesel vs ${fmtCurr(evPower)} EV`),
        ],
        warnings: paybackYrs > 6 ? ['Long EV CapEx payback (>6 yrs)—prioritize higher-mileage urban routes or utility charging grants.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'SOP Audit Compliance Rate Calc'),
    name: 'SOP Audit Compliance Rate Calc',
    sector: 'Operations',
    shortDescription: 'Track multi-site operational quality pass percentages cleanly across passed, critical-fail, and waived items.',
    usageNote: 'Enter total audited checkpoints across facilities, passed checkpoints, and automatic critical-fail safety breaches.',
    benchmarkLabel: 'Site SOP Compliance (%)',
    defaultFloor: 85,
    defaultCeiling: 100,
    checklistItems: [
      'Separate zero-tolerance safety/food-safety critical misses from minor cosmetic gaps',
      'Assign concrete Corrective Action (CAPA) owner and 14-day due date per miss',
      'Require timestamped photo verification before marking deviations closed',
      'Benchmark site scores cleanly across regional managers monthly',
      'Update outdated SOP revision steps immediately when floor reality shifts safely',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-Site SOP Quality Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Pass Rate = Passed Checkpoints / Applicable Checkpoints\n- Rule: Any Critical Safety Violation flags overall site score as Conditional.`,
    fields: [
      numField('totalChecks', 'Applicable Audit Checkpoints', '120', '1'),
      numField('passed', 'Checkpoints Passed Cleanly', '109', '0'),
      numField('criticalFails', 'Critical Safety / Compliance Failures', '1', '0'),
    ],
    compute: (i) => {
      const tot = Math.max(1, pNum(i, 'totalChecks', 120));
      const pass = Math.max(0, Math.min(tot, pNum(i, 'passed', 109)));
      const crit = Math.max(0, pNum(i, 'criticalFails', 1));
      const passPct = (pass / tot) * 100;
      const standing = crit > 0 ? 'CONDITIONAL (Critical Failure Present)' : passPct >= 92 ? 'GREEN PASS' : passPct >= 85 ? 'NEEDS CAPA' : 'FAIL';
      return {
        rows: [
          mkRow('SOP Audit Score', `${fmtPctVal(passPct)} (${standing})`, true, crit > 0 || passPct < 85 ? 'warning' : 'positive'),
          mkRow('Open Non-Conformances', `${tot - pass} total (${crit} critical)`, true),
        ],
        warnings: crit > 0 ? [`${crit} Critical safety/compliance breach flagged—requires immediate 48h CAPA sign-off.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Operations', 'Vendor Single-Source Risk Scorer'),
    name: 'Vendor Single-Source Risk Scorer',
    sector: 'Operations',
    shortDescription: 'Quantify annual revenue at risk from sole-source critical components alongside multi-source qualification buffer.',
    usageNote: 'Enter dependent annual product revenue, vendor switching/re-tooling lead weeks, and weeks of safety stock.',
    benchmarkLabel: 'Unhedged Revenue Exposure ($)',
    defaultFloor: 0,
    defaultCeiling: 2000000,
    checklistItems: [
      'Qualify secondary backup supplier cleanly for every top-20 revenue SKU',
      'Keep safety buffer stock comfortably >= dual-source emergency qualification weeks',
      'Retain ownership of factory custom tooling dies cleanly in vendor contracts',
      'Audit supplier geographic concentration (port/tariff/weather correlation)',
      'Verify vendor financial credit health annually ahead of peak inventory buys',
    ],
    templateBody: (org, owner, period) =>
      `# Sole-Source Supply Risk Exposure — ${org}\nOwner: ${owner} | Period: ${period}\n- Exposed Weeks = MAX(0, Re-Tool/Qualification Lead Weeks - On-Hand Buffer Weeks).`,
    fields: [
      numField('annualRev', 'Dependent Annual Product Revenue ($)', '1800000'),
      numField('qualWeeks', 'Backup Supplier Qualification Lead (Wks)', '14', '1'),
      numField('stockWeeks', 'On-Hand Safety Buffer Coverage (Wks)', '5', '0'),
    ],
    compute: (i) => {
      const rev = Math.max(0, pNum(i, 'annualRev', 1800000));
      const qual = Math.max(1, pNum(i, 'qualWeeks', 14));
      const stock = Math.max(0, pNum(i, 'stockWeeks', 5));
      const gapWeeks = Math.max(0, qual - stock);
      const revAtRisk = (rev / 52) * gapWeeks;
      const riskRatio = rev > 0 ? (revAtRisk / rev) * 100 : 0;
      return {
        rows: [
          mkRow('Unhedged Revenue at Risk', fmtCurr(revAtRisk), true, gapWeeks > 4 ? 'danger' : gapWeeks > 0 ? 'warning' : 'positive'),
          mkRow('Unprotected Disruption Gap', `${gapWeeks} weeks`, true),
          mkRow('Annual Revenue Exposure %', fmtPctVal(riskRatio)),
        ],
        warnings: gapWeeks > 4 ? [`${gapWeeks}-week stockout gap on sole-source component—begin second-source qualification or raise safety stock.`] : [],
      };
    },
  },
];
