const RECENT_TOOLS_KEY = 'arnzo.hub.recent_tools.v1';
const MAX_RECENT_TOOLS = 8;

export function getRecentToolIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
  } catch {
    return [];
  }
}

export function recordRecentToolId(toolId: string): string[] {
  const existing = getRecentToolIds();
  const updated = [toolId, ...existing.filter((id) => id !== toolId)].slice(0, MAX_RECENT_TOOLS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore quota or private-browsing storage errors
  }
  return updated;
}

export function clearRecentTools(): string[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(RECENT_TOOLS_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}
