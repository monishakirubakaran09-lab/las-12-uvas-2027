const STORAGE_KEY = 'las_12_uvas_wishes_2027_v1';

export function loadWishes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return Array(12).fill('');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 12) {
      return parsed.map((v) => (typeof v === 'string' ? v : ''));
    }
    return Array(12).fill('');
  } catch {
    return Array(12).fill('');
  }
}

export function saveWishes(wishes) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // Gracefully ignore storage errors in restricted browsing modes
  }
}

export function clearWishes() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function countCompletedWishes(wishes) {
  return wishes.filter((w) => w && w.trim().length > 0).length;
}
