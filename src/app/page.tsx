import type { Metadata } from 'next';
import Storefront from '@/components/storefront';
import JsonLd from '@/components/seo/json-ld';
import { createStoreStructuredData } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Авторские букеты и доставка цветов',
  description: 'Выберите авторский букет из сезонных цветов в Fleuré. Розы, пионы, тюльпаны и композиции ручной работы с бережной доставкой.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Авторские букеты и доставка цветов | Fleuré',
    description: 'Цветы, которые говорят за вас. Авторские композиции из сезонных цветов.',
    url: '/',
    type: 'website',
    locale: 'ru_RU',
    siteName: 'Fleuré',
    images: [{
      url: '/og-image.png',
      width: 1200,
      height: 630,
      alt: 'Fleuré — авторские букеты и цветочная мастерская',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Авторские букеты и доставка цветов | Fleuré',
    description: 'Цветы, которые говорят за вас. Авторские композиции из сезонных цветов.',
    images: ['/og-image.png'],
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={createStoreStructuredData()} />
      <Storefront />
    </>
  );
}
