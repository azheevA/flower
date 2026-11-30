import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import ProductDetail from '@/components/products/product-detail';
import { createProductStructuredData } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { findProduct, products } from '@/lib/products';

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.id }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return { title: 'Букет не найден', robots: { index: false, follow: false } };

  const canonical = `/bouquets/${product.id}`;
  return {
    title: `${product.name} — авторский букет`,
    description: `${product.description} ${product.stems}. Закажите букет Fleuré с доставкой.`,
    alternates: { canonical },
    openGraph: {
      title: `${product.name} | Fleuré`,
      description: product.description,
      url: absoluteUrl(canonical),
      images: product.gallery.map((url) => ({ url, alt: product.name })),
      type: 'website',
      locale: 'ru_RU',
      siteName: 'Fleuré',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Fleuré`,
      description: product.description,
      images: [product.image],
    },
  };
}

export default async function BouquetPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return notFound();

  const productUrl = absoluteUrl(`/bouquets/${product.id}`);
  const breadcrumbStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Букеты', item: absoluteUrl('/#catalog') },
      { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <>
      <JsonLd data={createProductStructuredData(product)} />
      <JsonLd data={breadcrumbStructuredData} />
      <ProductDetail product={product} />
    </>
  );
}
