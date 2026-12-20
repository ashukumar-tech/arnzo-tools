import type { ToolDefinition } from '@/src/types/tool';

/**
 * Generates clean 110–155 character SEO meta descriptions on demand without
 * pre-materializing 1,000+ redundant strings into the initial JS bundle.
 */
function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > Math.floor(maxLen * 0.6) ? cut.slice(0, lastSpace) : cut;
  return base.replace(/[,;:\-–\s]+$/, '');
}

export function fitMetaDescription(primary: string, toolName: string, category: string): string {
  const cleanPrimary = primary.replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  const catLower = category.toLowerCase();

  const completeEndings = [
    ` Use ${toolName} online in your browser.`,
    ` Free ${catLower} tool on ARNZO, runs locally.`,
    ` Free client-side ${catLower} tool on ARNZO.`,
    ` Runs locally in your browser on ARNZO.`,
    ` Client-side tool on ARNZO, zero uploads.`,
    ` Runs locally in browser.`,
  ];

  for (const ending of completeEndings) {
    const candidate = `${cleanPrimary}.${ending}`;
    if (candidate.length >= 110 && candidate.length <= 155) {
      return candidate;
    }
  }

  if (cleanPrimary.length >= 109 && cleanPrimary.length <= 154) {
    return `${cleanPrimary}.`;
  }

  if (cleanPrimary.length > 154) {
    const cut = trimAtWordBoundary(cleanPrimary, 154).replace(
      /\b(and|or|with|for|on|in|to|of|the|a|an|zero)$/i,
      '',
    ).replace(/[,;:\-–\s.]+$/, '');
    if (cut.length >= 109 && cut.length <= 154) {
      return `${cut}.`;
    }
    return `${trimAtWordBoundary(cleanPrimary, 154)}.`;
  }

  const expanded = `${cleanPrimary}. Run ${toolName} locally in your browser on ARNZO with zero uploads.`;
  if (expanded.length >= 110 && expanded.length <= 155) {
    return expanded;
  }
  if (expanded.length > 155) {
    const cut = trimAtWordBoundary(expanded, 154).replace(
      /\b(and|or|with|for|on|in|to|of|the|a|an|zero)$/i,
      '',
    ).replace(/[,;:\-–\s.]+$/, '');
    if (cut.length >= 109 && cut.length <= 154) {
      return `${cut}.`;
    }
  }

  const padded = `${cleanPrimary}. Free online ${toolName} (${catLower}) running locally in your browser on ARNZO.`;
  if (padded.length <= 155 && padded.length >= 110) {
    return padded;
  }
  return `${trimAtWordBoundary(padded, 154)}.`;
}

export function getToolTitle(tool: ToolDefinition): string {
  const suffix = ' | ARNZO';
  const maxTotal = 60;
  const benefit = trimAtWordBoundary(tool.subcategory, 18);
  const withBenefit = `${tool.name} - ${benefit}${suffix}`;
  if (withBenefit.length <= maxTotal) {
    return withBenefit;
  }
  const plain = `${tool.name}${suffix}`;
  if (plain.length <= maxTotal) {
    return plain;
  }
  return `${trimAtWordBoundary(tool.name, maxTotal - suffix.length)}${suffix}`;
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
