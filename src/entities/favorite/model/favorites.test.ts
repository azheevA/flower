import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_STORAGE_KEY,
  getFavoritesSnapshot,
  parseFavoritesSnapshot,
  readFavorites,
  subscribeToFavorites,
  toggleFavorite,
  writeFavorites,
} from './favorites';

beforeEach(() => {
  window.localStorage.clear();
});

describe('favorites store', () => {
  it('stores and restores valid product ids', () => {
    writeFavorites(['mellow-morning', 'pink-symphony']);

    expect(window.localStorage.getItem(FAVORITES_STORAGE_KEY)).toBe(
      '["mellow-morning","pink-symphony"]',
    );
    expect(readFavorites()).toEqual(['mellow-morning', 'pink-symphony']);
  });

  it('removes duplicates and ignores unknown product ids', () => {
    writeFavorites(['mellow-morning', 'mellow-morning', 'not-a-product']);

    expect(readFavorites()).toEqual(['mellow-morning']);
  });

  it('handles malformed snapshots safely', () => {
    expect(parseFavoritesSnapshot('{broken')).toEqual([]);
    expect(parseFavoritesSnapshot('{"favorite":"mellow-morning"}')).toEqual([]);
    expect(parseFavoritesSnapshot('["missing-product"]')).toEqual([]);
  });

  it('toggles a product without mutating the original array', () => {
    const initial = ['mellow-morning'];

    expect(toggleFavorite(initial, 'pink-symphony')).toEqual([
      'mellow-morning',
      'pink-symphony',
    ]);
    expect(toggleFavorite(initial, 'mellow-morning')).toEqual([]);
    expect(initial).toEqual(['mellow-morning']);
  });

  it('notifies subscribers after a write', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToFavorites(listener);

    writeFavorites(['mellow-morning']);

    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it('returns an empty snapshot when storage is empty', () => {
    expect(getFavoritesSnapshot()).toBe('[]');
  });
});
