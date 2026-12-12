import type { ToolDefinition } from '@/src/types/tool';

/**
 * Generates clean 140–160 character SEO meta descriptions on demand without
 * pre-materializing 1,000+ redundant strings into the initial JS bundle.
 */
export function fitMetaDescription(primary: string, toolName: string, category: string): string {
  const cleanPrimary = primary.replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  const catLower = category.toLowerCase();

  const completeEndings = [
    ` Free ${catLower} tool on ARNZO with instant local results and zero uploads.`,
    ` Run ${toolName} directly in your browser on ARNZO with zero uploads.`,
    ` Free client-side ${catLower} utility by ARNZO with instant local output.`,
    ` Instant browser execution on ARNZO with zero tracking or signups.`,
    ` Free client-side browser utility by ARNZO with zero uploads.`,
    ` Fast local execution in your browser on ARNZO.`,
    ` Free online browser tool by ARNZO.`,
    ` Runs locally in your browser.`,
  ];

  for (const ending of completeEndings) {
    const candidate = `${cleanPrimary}.${ending}`;
    if (candidate.length >= 140 && candidate.length <= 160) {
      return candidate;
    }
  }

  const shortBase = `${cleanPrimary}. Run ${toolName} locally in your browser on ARNZO.`;
  if (shortBase.length >= 140 && shortBase.length <= 160) {
    return shortBase;
  }

  const base = `${cleanPrimary}.`;
  const minAdd = 140 - base.length;
  const maxAdd = 160 - base.length;

  if (maxAdd <= 0) {
    const cut = cleanPrimary.slice(0, 159);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 135 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '')}.`;
  }

  const dynamicClauses = [
    ` Fast, free ${toolName} utility running client-side on ARNZO with zero file uploads.`,
    ` Use ${toolName} free online on ARNZO with instant client-side browser execution.`,
    ` Free ${toolName} on ARNZO: runs locally in browser with zero uploads.`,
    ` Free client-side ${toolName} on ARNZO with zero server uploads.`,
    ` Instant local ${toolName} on ARNZO with zero uploads.`,
    ` Free client-side browser tool by ARNZO, zero uploads.`,
    ` Free browser-native utility on ARNZO, zero uploads.`,
    ` Fast client-side ARNZO utility with zero uploads.`,
    ` Instant client-side ARNZO browser utility.`,
    ` Free browser tool on ARNZO.`,
  ];

  for (const clause of dynamicClauses) {
    if (clause.length >= minAdd && clause.length <= maxAdd) {
      return `${base}${clause}`;
    }
  }

  const fallback = ` Use ${toolName} free online on ARNZO for fast, private, client-side browser processing with zero server uploads or account signups.`;
  const target = `${base}${fallback}`;
  if (target.length <= 160 && target.length >= 140) {
    return target;
  }
  const cut = target.slice(0, 159);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > 138 ? cut.slice(0, lastSpace) : cut)
    .replace(/\b(and|or|with|for|on|in|to|of|the|a|an|zero)$/i, '')
    .replace(/[,;:\s.]+$/, '');
  if (trimmed.length >= 139 && trimmed.length <= 159) {
    return `${trimmed}.`;
  }
  return `${base} Free client-side ARNZO ${catLower} tool with instant browser results.`.slice(0, 160);
}

export function getToolTitle(tool: ToolDefinition): string {
  return `${tool.name} – Free Online ${tool.subcategory} Tool | ARNZO`;
}

export function getToolMetaDescription(tool: ToolDefinition): string {
  return fitMetaDescription(tool.shortDescription, tool.name, tool.category);
}

export function getToolUsageNote(tool: ToolDefinition): string {
  if (tool.usageNote) return tool.usageNote;
  if (tool.engine === 'unit-converter') {
    return `Enter a value in ${tool.name} to convert immediately, swap units, or inspect the multi-value reference table.`;
  }
  return `Run ${tool.name} directly in your browser with instant client-side execution and zero server uploads.`;
}
