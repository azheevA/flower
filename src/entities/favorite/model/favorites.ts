import { products } from '@/entities/bouquet';

export const FAVORITES_STORAGE_KEY = 'fleure-favorites-v1';

const EMPTY_FAVORITES_SNAPSHOT = '[]';
let volatileFavoritesSnapshot = EMPTY_FAVORITES_SNAPSHOT;
const productIds = new Set(products.map((product) => product.id));

export function parseFavoritesSnapshot(snapshot: string): string[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) return [];

    return [...new Set(parsed.filter((value): value is string =>
      typeof value === 'string' && productIds.has(value),
    ))];
  } catch {
    return [];
  }
}

export function getFavoritesSnapshot(): string {
  if (typeof window === 'undefined') return EMPTY_FAVORITES_SNAPSHOT;

  try {
    return window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? EMPTY_FAVORITES_SNAPSHOT;
  } catch {
    return volatileFavoritesSnapshot;
  }
}

export function getServerFavoritesSnapshot() {
  return EMPTY_FAVORITES_SNAPSHOT;
}

export function subscribeToFavorites(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => undefined;

  window.addEventListener('storage', onStoreChange);
  window.addEventListener('pageshow', onStoreChange);
  window.addEventListener('focus', onStoreChange);
  window.addEventListener('fleure-favorites-change', onStoreChange);

  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener('pageshow', onStoreChange);
    window.removeEventListener('focus', onStoreChange);
    window.removeEventListener('fleure-favorites-change', onStoreChange);
  };
}

export function readFavorites() {
  return parseFavoritesSnapshot(getFavoritesSnapshot());
}

export function writeFavorites(ids: string[]) {
  if (typeof window === 'undefined') return;

  const normalized = [...new Set(ids.filter((id) => productIds.has(id)))];
  const snapshot = JSON.stringify(normalized);
  volatileFavoritesSnapshot = snapshot;

  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, snapshot);
  } catch {
    // Keep favorites functional in the current tab if browser storage is unavailable.
  }

  window.dispatchEvent(new Event('fleure-favorites-change'));
}

export function toggleFavorite(ids: string[], productId: string) {
  if (!productIds.has(productId)) return ids;
  return ids.includes(productId)
    ? ids.filter((id) => id !== productId)
    : [...ids, productId];
}
