import type { Product } from '@/entities/bouquet';
import { absoluteUrl } from '@/shared/config/site';

export function createStoreStructuredData() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Florist',
      '@id': absoluteUrl('/#florist'),
      name: 'Fleuré — цветочная мастерская',
      url: absoluteUrl('/'),
      image: absoluteUrl('/og-image.png'),
      logo: absoluteUrl('/icon.svg'),
      description: 'Авторские букеты из сезонных цветов. Цветы, которые говорят за вас.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': absoluteUrl('/#website'),
      name: 'Fleuré',
      url: absoluteUrl('/'),
      inLanguage: 'ru-RU',
      publisher: { '@id': absoluteUrl('/#florist') },
    },
  ] as const;
}

export function createProductStructuredData(product: Product) {
  const productUrl = absoluteUrl(`/bouquets/${product.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.gallery,
    sku: product.id,
    category: product.category,
    brand: {
      '@type': 'Brand',
      name: 'Fleuré',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'EUR',
      price: product.price.toFixed(2),
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
