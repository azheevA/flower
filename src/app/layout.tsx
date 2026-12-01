import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SITE_NAME, SITE_URL } from '@/shared/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: SITE_NAME,
    template: '%s | Fleuré',
  },
  description: 'Авторские букеты из сезонных цветов. Собираем вручную, упаковываем с заботой и доставляем к вашему особому моменту.',
  applicationName: 'Fleuré Atelier Floral',
  keywords: ['цветы', 'букеты', 'доставка цветов', 'авторские букеты', 'цветочная мастерская', 'пионы', 'розы', 'тюльпаны'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: SITE_NAME,
    description: 'Цветы, которые говорят за вас.',
    type: 'website',
    url: SITE_URL,
    locale: 'ru_RU',
    siteName: 'Fleuré',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Fleuré — цветочная мастерская' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: 'Цветы, которые говорят за вас.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f8f5ef',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="m-0 min-h-screen bg-paper font-sans text-sm text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
