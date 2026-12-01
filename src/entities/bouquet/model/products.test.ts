import { describe, expect, it } from 'vitest';
import { findProduct, image, money, products, searchProducts, sortProducts } from '@/entities/bouquet';

describe('product catalog helpers', () => {
  it('finds a product by its slug', () => {
    expect(findProduct('mellow-morning')?.name).toBe('Тихое утро');
  });

  it('returns undefined for an unknown product slug', () => {
    expect(findProduct('unknown')).toBeUndefined();
  });

  it('formats prices as euro values', () => {
    expect(money(products[0].price)).toContain('€');
  });

  it('builds optimized Unsplash image URLs', () => {
    expect(image('photo-123', 1200)).toBe('https://images.unsplash.com/photo-123?auto=format&fit=crop&w=1200&q=85');
  });
});

describe('sortProducts', () => {
  it('keeps the editorial order for featured products', () => {
    expect(sortProducts(products, 'featured').map((product) => product.id)).toEqual(
      products.map((product) => product.id),
    );
  });

  it('sorts products by ascending and descending price', () => {
    const ascending = sortProducts(products, 'price-asc');
    const descending = sortProducts(products, 'price-desc');

    expect(ascending[0]?.name).toBe('Весенние ноты');
    expect(ascending[ascending.length - 1]?.name).toBe('Облако пионов');
    expect(descending[0]?.name).toBe('Облако пионов');
    expect(descending[descending.length - 1]?.name).toBe('Весенние ноты');
  });

  it('sorts products by Russian name without mutating the source array', () => {
    const originalIds = products.map((product) => product.id);
    const sorted = sortProducts(products, 'name-asc');

    expect(sorted[0]?.name).toBe('Белый хлопок');
    expect(products.map((product) => product.id)).toEqual(originalIds);
  });
});


describe('searchProducts', () => {
  it('ranks direct flower-name matches before broad word-prefix matches', () => {
    expect(searchProducts(products, 'пион').slice(0, 3).map((product) => product.id)).toEqual([
      'peony-cloud',
      'mellow-morning',
      'pink-symphony',
    ]);
  });

  it('returns an empty list when no product matches', () => {
    expect(searchProducts(products, 'орхидея')).toEqual([]);
  });

  it('does not mutate the source product list', () => {
    const originalIds = products.map((product) => product.id);
    searchProducts(products, 'роза');
    expect(products.map((product) => product.id)).toEqual(originalIds);
  });
});
