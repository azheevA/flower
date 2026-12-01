import { describe, expect, it } from 'vitest';
import { products } from '@/entities/bouquet';
import { createProductStructuredData, createStoreStructuredData, serializeJsonLd } from './seo';

const product = products[0];

describe('structured data', () => {
  it('describes the florist and website without fabricated contact details', () => {
    const [florist, website] = createStoreStructuredData();

    expect(florist['@type']).toBe('Florist');
    expect(florist.name).toContain('Fleuré');
    expect(florist.url).toMatch(/^https:\/\//);
    expect(florist).not.toHaveProperty('address');
    expect(florist).not.toHaveProperty('telephone');
    expect(website['@type']).toBe('WebSite');
    expect(website.inLanguage).toBe('ru-RU');
  });

  it('creates a Product offer using the product catalog price and EUR currency', () => {
    const structuredData = createProductStructuredData(product);

    expect(structuredData['@type']).toBe('Product');
    expect(structuredData.name).toBe(product.name);
    expect(structuredData.image).toEqual(product.gallery);
    expect(structuredData.offers).toMatchObject({
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: product.price.toFixed(2),
    });
  });

  it('escapes less-than characters before embedding JSON-LD in HTML', () => {
    expect(serializeJsonLd({ name: '</script><script>alert(1)</script>' }))
      .not.toContain('</script>');
  });
});
