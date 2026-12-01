import type { MetadataRoute } from 'next';
import { products } from '@/entities/bouquet';
import { absoluteUrl } from '@/shared/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...products.map((product) => ({
      url: absoluteUrl(`/bouquets/${product.id}`),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
