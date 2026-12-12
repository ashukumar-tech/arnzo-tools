import { CATEGORY_DIRECTORY, type CategoryMetadata } from '@/src/data/categories';
import type { ToolDefinition } from '@/src/types/tool';

export interface SearchMatch {
  tool: ToolDefinition;
  score: number;
}

/**
 * Queries ONLY published/ready utilities passed in (typically `PUBLISHED_TOOLS`).
 * Supports exact slug/URL matching, name prefixes, partial words, categories, sectors, and tags.
 */
export function searchPublishedTools(
  tools: ToolDefinition[],
  rawQuery: string,
): ToolDefinition[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return tools;

  // Allow pasting full or relative tool URLs (e.g. "/tools/gst-cgst-sgst-igst")
  const cleanUrlSlug = trimmed
    .replace(/^https?:\/\/[^/]+/, '')
    .replace(/^\/tools\//, '')
    .replace(/\/+$/, '');

  const normalizedQuery = cleanUrlSlug.replace(/[-_/]+/g, ' ').trim();
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const scored: SearchMatch[] = [];

  for (const tool of tools) {
    if (tool.status !== 'READY' && tool.status !== 'PUBLISHED') continue;

    const nameLower = tool.name.toLowerCase();
    const slugLower = tool.slug.toLowerCase();
    const catLower = tool.category.toLowerCase();
    const subLower = tool.subcategory.toLowerCase();
    const descLower = tool.shortDescription.toLowerCase();
    const tagsLower = tool.tags.join(' ').toLowerCase();

    let score = 0;
    const isExactUrlOrSlug = slugLower === cleanUrlSlug || tool.id.toLowerCase() === cleanUrlSlug;

    if (isExactUrlOrSlug) {
      score += 250;
    } else if (nameLower === trimmed) {
      score += 180;
    } else if (nameLower.startsWith(trimmed) || slugLower.startsWith(cleanUrlSlug)) {
      score += 120;
    }

    const haystack = `${nameLower} ${slugLower} ${catLower} ${subLower} ${descLower} ${tagsLower}`;
    let matchedAll = isExactUrlOrSlug;

    if (!isExactUrlOrSlug) {
      matchedAll = tokens.length > 0;
      for (const token of tokens) {
        if (!haystack.includes(token)) {
          matchedAll = false;
          break;
        }
        if (nameLower.includes(token)) score += 30;
        else if (tagsLower.includes(token)) score += 20;
        else if (subLower.includes(token) || catLower.includes(token)) score += 15;
        else score += 8;
      }
    }

    if (matchedAll) {
      if (tool.popular) score += 4;
      if (tool.featured) score += 2;
      scored.push({ tool, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
  return scored.map((s) => s.tool);
}

export function searchCategories(rawQuery: string): CategoryMetadata[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return CATEGORY_DIRECTORY;

  return CATEGORY_DIRECTORY.filter((cat) => {
    const text = `${cat.name} ${cat.headline} ${cat.description} ${cat.featuredSectors.join(' ')}`.toLowerCase();
    return text.includes(q);
  });
}
