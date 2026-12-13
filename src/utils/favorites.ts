const FAVORITES_KEY = 'arnzo_favorite_tools_v1';

export function getFavoriteToolIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function isFavoriteToolId(id: string): boolean {
  return getFavoriteToolIds().includes(id);
}

export function toggleFavoriteToolId(id: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = getFavoriteToolIds();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current].slice(0, 50);
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('arnzo-favorites-changed'));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
