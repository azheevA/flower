import type { MetadataRoute } from 'next';
import { products } from '@/lib/products';
import { absoluteUrl } from '@/lib/site';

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
