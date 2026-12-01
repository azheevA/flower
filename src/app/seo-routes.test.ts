import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { products } from '@/entities/bouquet';
import { absoluteUrl } from '@/shared/config/site';

describe('SEO route handlers', () => {
  it('includes the home page and every bouquet in the sitemap', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(entries).toHaveLength(products.length + 1);
    expect(urls).toContain(absoluteUrl('/'));
    for (const product of products) {
      expect(urls).toContain(absoluteUrl(`/bouquets/${product.id}`));
    }
  });

  it('allows public pages and points crawlers to the sitemap', () => {
    const rules = robots();

    expect(rules.sitemap).toBe(absoluteUrl('/sitemap.xml'));
    expect(rules.rules).toEqual([{
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    }]);
  });
});
