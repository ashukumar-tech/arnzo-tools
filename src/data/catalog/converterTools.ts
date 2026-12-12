import { buildTool } from '@/src/data/catalog/helpers';
import type { ToolDefinition } from '@/src/types/tool';
import { UNIT_GROUPS } from '@/src/utils/unitMath';

const POPULAR_PAIRS = new Set([
  'cm-to-in',
  'in-to-cm',
  'km-to-mi',
  'mi-to-km',
  'kg-to-lb',
  'lb-to-kg',
  'c-to-f',
  'f-to-c',
  'mb-to-gb',
  'gb-to-mb',
  'm-to-ft',
  'ft-to-m',
]);

export const CONVERTER_TOOLS: ToolDefinition[] = (() => {
  const items: ToolDefinition[] = [];

  for (const group of UNIT_GROUPS) {
    for (const from of group.units) {
      for (const to of group.units) {
        if (from.id === to.id) continue;
        const slug = `${from.id}-to-${to.id}-converter`;
        const pairKey = `${from.id}-to-${to.id}`;

        items.push(
          buildTool({
            id: slug,
            slug,
            name: `${from.name} to ${to.name}`,
            category: 'Converters',
            subcategory: group.subcategory,
            sector: group.subcategory,
            shortDescription: `Convert ${from.name} (${from.symbol}) to ${to.name} (${to.symbol}) with exact precision and quick reference table.`,
            popular: POPULAR_PAIRS.has(pairKey),
            tags: [from.id, to.id, from.symbol, to.symbol, group.groupId, 'convert'],
            icon: 'arrowLeftRight',
            engine: 'unit-converter',
            presetKey: `${group.groupId}:${from.id}:${to.id}`,
          }),
        );
      }
    }
  }

  return items;
})();
