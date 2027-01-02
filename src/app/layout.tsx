import type {Metadata} from 'next';
import React from 'react';
import {Layout} from '../components/Layout';
import './globals.css';

const FAVICON_DATA_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'%3E%3Crect width='64' height='64' rx='12' fill='%23F4B938'/%3E%3Cpath d='M18 51C29 50 40 44 37 36C34 29 19 30 20 22C21 16 29 14 33 13' stroke='%230E1324' stroke-width='6.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M33 20V8' stroke='%230E1324' stroke-width='3.5' stroke-linecap='round'/%3E%3Cpath d='M34 9C40 7 45 11 51 9C49 14 48 16 44 17C39 18 37 16 34 17V9Z' fill='%23C92A22'/%3E%3C/svg%3E";

export const metadata: Metadata = {
  title: {
    default: 'Sratome — Websites, Apps, AI and Growth',
    template: '%s | Sratome',
  },
  description:
    'Hello world, we are Sratome — a global digital growth agency crafting websites, mobile apps, AI creative, performance marketing, social media, and video production.',
  icons: {
    icon: [{url: FAVICON_DATA_URL, type: 'image/svg+xml'}],
  },
  openGraph: {
    title: 'Sratome — Websites, Apps, AI and Growth',
    description:
      'Websites, apps, AI creative, and performance marketing built for ambitious businesses worldwide.',
    type: 'website',
    siteName: 'Sratome',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Sratome',
    creator: '@Sratome',
    title: 'Sratome — Websites, Apps, AI and Growth',
    description:
      'Websites, apps, AI creative, and performance marketing built for ambitious businesses worldwide.',
  },
};

const JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Sratome',
  email: 'sratome27@gmail.com',
  telephone: '+91 9775777851',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kolkata',
    addressCountry: 'IN',
  },
  sameAs: ['https://x.com/Sratome'],
  slogan: 'Websites, Apps, AI and Growth.',
  description:
    'A global digital agency combining technology, creativity and marketing to help businesses establish, manage and grow their digital presence.',
  areaServed: 'Worldwide',
});

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON_LD}} />
      </head>
      <body className="bg-[#FAF6EC] text-[#141413] antialiased selection:bg-[#EE5836]/20 selection:text-[#141413]">
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
