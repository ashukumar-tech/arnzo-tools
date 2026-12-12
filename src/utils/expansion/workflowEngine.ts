import type { BusinessComputationOutput, BusinessFieldDef } from '@/src/utils/businessMath';
import { SECTORS_BATCH_1 } from '@/src/utils/expansion/sectorsBatch1';
import { SECTORS_BATCH_2 } from '@/src/utils/expansion/sectorsBatch2';
import { SECTORS_BATCH_3 } from '@/src/utils/expansion/sectorsBatch3';
import { SECTORS_BATCH_4 } from '@/src/utils/expansion/sectorsBatch4';
import {
  type ExpansionTopicSpec,
  fmtDec,
  fmtPctVal,
  mkRow,
  numField,
  pNum,
  selField,
  textField,
} from '@/src/utils/expansion/types';

export const ALL_EXPANSION_TOPICS: ExpansionTopicSpec[] = [
  ...SECTORS_BATCH_1,
  ...SECTORS_BATCH_2,
  ...SECTORS_BATCH_3,
  ...SECTORS_BATCH_4,
];

const TOPIC_MAP = new Map<string, ExpansionTopicSpec>(
  ALL_EXPANSION_TOPICS.map((t) => [t.id, t]),
);

export type WorkflowMode =
  | 'core'
  | 'template-generator'
  | 'audit-checklist'
  | 'sensitivity-matrix'
  | 'threshold-validator';

const MODE_SUFFIXES: Array<[Exclude<WorkflowMode, 'core'>, string]> = [
  ['template-generator', '-template-generator'],
  ['audit-checklist', '-audit-checklist'],
  ['sensitivity-matrix', '-sensitivity-matrix'],
  ['threshold-validator', '-threshold-validator'],
];

export function resolveExpansionTopic(preset: string): {
  topic: ExpansionTopicSpec;
  mode: WorkflowMode;
} | null {
  const direct = TOPIC_MAP.get(preset);
  if (direct) return { topic: direct, mode: 'core' };

  for (const [mode, suffix] of MODE_SUFFIXES) {
    if (preset.endsWith(suffix)) {
      const baseId = preset.slice(0, -suffix.length);
      const topic = TOPIC_MAP.get(baseId);
      if (topic) return { topic, mode };
    }
  }
  return null;
}

export function getExpansionFields(preset: string): BusinessFieldDef[] | null {
  const resolved = resolveExpansionTopic(preset);
  if (!resolved) return null;
  const { topic, mode } = resolved;

  if (mode === 'core') {
    return topic.fields;
  }

  if (mode === 'template-generator') {
    const midTarget = Number(
      ((topic.defaultFloor + topic.defaultCeiling) / 2).toFixed(2),
    );
    return [
      textField('orgName', 'Organization / Team Name', 'Acme Operations', 'Enter company or pod name'),
      textField('ownerName', 'Document Owner / Role', `${topic.sector} Lead`, 'Enter reviewer role'),
      textField('periodLabel', 'Review Period / Quarter', '2026 Q3', 'e.g. 2026 Q3'),
      numField('targetMetric', `Target ${topic.benchmarkLabel}`, String(midTarget)),
      selField('outputFormat', 'Export Template Format', 'markdown', [
        { value: 'markdown', label: 'Markdown Runbook (.md)' },
        { value: 'json', label: 'Structured JSON Config (.json)' },
      ]),
    ];
  }

  if (mode === 'audit-checklist') {
    const scoreOpts = [
      { value: '20', label: 'Pass (20/20 pts)' },
      { value: '10', label: 'Partial (10/20 pts)' },
      { value: '0', label: 'Missing Gap (0/20 pts)' },
    ];
    const defaults = ['20', '20', '10', '20', '10'];
    return topic.checklistItems.map((item, idx) =>
      selField(`chk${idx}`, item, defaults[idx] ?? '20', scoreOpts),
    );
  }

  if (mode === 'sensitivity-matrix') {
    return [
      ...topic.fields,
      numField('shockPct', 'Scenario Shock Variance Step (%)', '15', '1'),
    ];
  }

  // threshold-validator
  const span = topic.defaultCeiling - topic.defaultFloor;
  const nominalObs = Number((topic.defaultFloor + span * 0.45).toFixed(2));
  return [
    numField('observed', `Observed ${topic.benchmarkLabel}`, String(nominalObs)),
    numField('minFloor', `Minimum Compliant Floor`, String(topic.defaultFloor), '-999999999'),
    numField('maxCeiling', `Maximum Safe Ceiling`, String(topic.defaultCeiling), '-999999999'),
    numField('warnBufferPct', 'Early-Warning Edge Buffer (%)', '10', '0'),
  ];
}

export function computeExpansionTool(
  preset: string,
  inputs: Record<string, string>,
): BusinessComputationOutput | null {
  const resolved = resolveExpansionTopic(preset);
  if (!resolved) return null;
  const { topic, mode } = resolved;

  if (mode === 'core') {
    return topic.compute(inputs);
  }

  if (mode === 'template-generator') {
    const org = (inputs.orgName || 'Acme Operations').trim();
    const owner = (inputs.ownerName || `${topic.sector} Lead`).trim();
    const period = (inputs.periodLabel || '2026 Q3').trim();
    const target = inputs.targetMetric || String(topic.defaultFloor);
    const fmt = inputs.outputFormat === 'json' ? 'json' : 'markdown';

    const body = topic.templateBody(org, owner, period);
    const checklistMd = topic.checklistItems
      .map((item, idx) => `- [ ] ${idx + 1}. ${item}`)
      .join('\n');

    const codeOutput =
      fmt === 'json'
        ? JSON.stringify(
            {
              template: topic.name,
              sector: topic.sector,
              organization: org,
              owner,
              period,
              targetBenchmark: {
                metric: topic.benchmarkLabel,
                targetValue: target,
                recommendedRange: [topic.defaultFloor, topic.defaultCeiling],
              },
              controls: topic.checklistItems,
            },
            null,
            2,
          )
        : `${body}\n- Target ${topic.benchmarkLabel}: ${target} (Healthy band: ${fmtDec(topic.defaultFloor, 2)} – ${fmtDec(topic.defaultCeiling, 2)})\n\n## Verification Controls\n${checklistMd}`;

    return {
      rows: [
        mkRow('Generated Artifact Ready', `${topic.sector} · ${fmt.toUpperCase()} Template`, true, 'positive'),
        mkRow(`Target ${topic.benchmarkLabel}`, `${target}`),
        mkRow('Included Controls', `${topic.checklistItems.length} action checkpoints`),
        mkRow('Template Document Size', `${codeOutput.split('\n').length} lines (${codeOutput.length} chars)`),
      ],
      warnings: [],
      codeOutput,
      codeLabel: `${topic.name} (${fmt.toUpperCase()})`,
    };
  }

  if (mode === 'audit-checklist') {
    let score = 0;
    const gaps: string[] = [];
    const partials: string[] = [];
    const lines: string[] = [];

    topic.checklistItems.forEach((item, idx) => {
      const val = Math.max(0, Math.min(20, pNum(inputs, `chk${idx}`, 20)));
      score += val;
      if (val === 0) {
        gaps.push(`Missing: ${item}`);
        lines.push(`- [FAIL] ${item} (0/20)`);
      } else if (val < 20) {
        partials.push(`Partial: ${item}`);
        lines.push(`- [PARTIAL] ${item} (${val}/20)`);
      } else {
        lines.push(`- [PASS] ${item} (20/20)`);
      }
    });

    const tier =
      score >= 90
        ? 'Audit-Ready (Low Risk)'
        : score >= 70
        ? 'Actionable Watchlist'
        : score >= 50
        ? 'Elevated Operational Risk'
        : 'Critical Gap Remediation';

    const report = `# ${topic.name} — Audit Readiness Summary\nScore: ${score}/100 (${tier})\n\n## Checkpoint Breakdown\n${lines.join('\n')}`;
    const warnings: string[] = [...gaps];
    if (score < 70 && gaps.length === 0) {
      warnings.push(`Readiness score ${score}/100 falls below 70—tighten partial controls before sign-off.`);
    }

    return {
      rows: [
        mkRow(
          'Operational Readiness Score',
          `${score} / 100 (${tier})`,
          true,
          score >= 80 ? 'positive' : score >= 60 ? 'warning' : 'danger',
        ),
        mkRow('Fully Passing Controls', `${topic.checklistItems.length - gaps.length - partials.length} / 5`),
        mkRow('Partial / Remediation Items', `${partials.length} partial · ${gaps.length} failing`),
      ],
      warnings,
      codeOutput: report,
      codeLabel: 'Markdown Audit Report',
    };
  }

  if (mode === 'sensitivity-matrix') {
    const shockPct = Math.max(1, Math.min(80, pNum(inputs, 'shockPct', 15)));
    const driverField =
      topic.fields.find((f) => f.type === 'number') ?? topic.fields[0];
    const baseDriverVal =
      driverField?.type === 'number'
        ? pNum(inputs, driverField.key, Number(driverField.defaultValue) || 100)
        : 100;

    const multipliers = [
      { label: `Worst (-${2 * shockPct}%)`, factor: 1 - (2 * shockPct) / 100 },
      { label: `Downside (-${shockPct}%)`, factor: 1 - shockPct / 100 },
      { label: 'Base Case (0%)', factor: 1 },
      { label: `Upside (+${shockPct}%)`, factor: 1 + shockPct / 100 },
      { label: `Best (+${2 * shockPct}%)`, factor: 1 + (2 * shockPct) / 100 },
    ];

    const tableLines: string[] = [
      `| Scenario | ${driverField?.label ?? 'Driver'} | Primary Output |`,
      '|---|---|---|',
    ];
    let baseSummary = '—';
    let worstSummary = '—';
    let bestSummary = '—';

    multipliers.forEach((m, idx) => {
      const stressedVal = driverField?.type === 'number' ? baseDriverVal * m.factor : baseDriverVal;
      const clonedInputs = { ...inputs };
      if (driverField?.type === 'number') {
        clonedInputs[driverField.key] = String(Number(stressedVal.toFixed(4)));
      }
      const res = topic.compute(clonedInputs);
      const topRow = res.rows[0];
      const valText = topRow ? `${topRow.value}` : '—';
      if (idx === 0) worstSummary = valText;
      if (idx === 2) baseSummary = topRow ? `${topRow.label}: ${topRow.value}` : '—';
      if (idx === 4) bestSummary = valText;
      tableLines.push(`| ${m.label} | ${fmtDec(stressedVal, 2)} | ${valText} |`);
    });

    return {
      rows: [
        mkRow('Base Scenario Output', baseSummary, true, 'positive'),
        mkRow(`Downside Shock (-${2 * shockPct}%)`, worstSummary, false, 'warning'),
        mkRow(`Upside Shock (+${2 * shockPct}%)`, bestSummary, false, 'neutral'),
        mkRow('Sensitivity Stress Driver', driverField?.label ?? 'Primary Input'),
      ],
      warnings: [],
      codeOutput: tableLines.join('\n'),
      codeLabel: '5-Point Sensitivity Table (Markdown)',
    };
  }

  // threshold-validator
  const obs = pNum(inputs, 'observed', topic.defaultFloor);
  const floor = pNum(inputs, 'minFloor', topic.defaultFloor);
  const ceiling = Math.max(floor, pNum(inputs, 'maxCeiling', topic.defaultCeiling));
  const bufPct = Math.max(0, Math.min(45, pNum(inputs, 'warnBufferPct', 10))) / 100;

  const span = Math.max(1e-6, ceiling - floor);
  const edgePad = span * bufPct;
  const belowFloor = obs < floor;
  const aboveCeiling = obs > ceiling;
  const nearEdge = !belowFloor && !aboveCeiling && (obs < floor + edgePad || obs > ceiling - edgePad);

  const status = belowFloor
    ? 'BREACH (Below Min Floor)'
    : aboveCeiling
    ? 'BREACH (Above Max Ceiling)'
    : nearEdge
    ? 'WARNING (Inside Edge Buffer)'
    : 'COMPLIANT PASS';

  const distToFloor = obs - floor;
  const distToCeiling = ceiling - obs;
  const nearestMargin = Math.min(Math.abs(distToFloor), Math.abs(distToCeiling));
  const warnings: string[] = [];
  if (belowFloor) {
    warnings.push(`${topic.benchmarkLabel} (${fmtDec(obs, 2)}) violates minimum floor (${fmtDec(floor, 2)}) by ${fmtDec(floor - obs, 2)}.`);
  } else if (aboveCeiling) {
    warnings.push(`${topic.benchmarkLabel} (${fmtDec(obs, 2)}) exceeds maximum ceiling (${fmtDec(ceiling, 2)}) by ${fmtDec(obs - ceiling, 2)}.`);
  } else if (nearEdge) {
    warnings.push(`Metric within ${fmtPctVal(bufPct * 100)} edge buffer of compliance boundary—monitor closely.`);
  }

  const ruleText = `${topic.name} Threshold Validation\n- Metric: ${topic.benchmarkLabel} = ${fmtDec(obs, 2)}\n- Approved Band: [${fmtDec(floor, 2)} .. ${fmtDec(ceiling, 2)}]\n- Result: ${status}`;

  return {
    rows: [
      mkRow(
        'Policy Validation Result',
        status,
        true,
        belowFloor || aboveCeiling ? 'danger' : nearEdge ? 'warning' : 'positive',
      ),
      mkRow('Distance to Nearest Limit', `${fmtDec(nearestMargin, 2)} units`),
      mkRow('Approved Tolerance Band', `${fmtDec(floor, 2)} to ${fmtDec(ceiling, 2)}`),
      mkRow('Margin vs Floor / Ceiling', `${distToFloor >= 0 ? '+' : ''}${fmtDec(distToFloor, 2)} / ${distToCeiling >= 0 ? '+' : ''}${fmtDec(distToCeiling, 2)}`),
    ],
    warnings,
    codeOutput: ruleText,
    codeLabel: 'Compliance Threshold Log',
  };
}
