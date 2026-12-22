import '@ui-sdk/core/web.css';
import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { internship } from '@/data/site';
import { siteUrl } from '@/data/url';
import { paintFirst } from '@/data/theme';
import './globals.css';

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--sans' });

const title = 'Meet Mehta: full-stack developer';
const description = `Final-year computer science student and full-stack developer. Builds web apps in Next.js and backend systems in Go. Looking for a 6-month internship from ${internship.from}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { type: 'website', title, description, images: ['/share.jpg'] },
  twitter: { card: 'summary_large_image' },
  /* raise v when the icon changes: browsers hold on to old tab icons */
  icons: { icon: '/favicon.svg?v=4', apple: '/apple-touch-icon.png?v=4' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'light dark', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f5f8' }, { media: '(prefers-color-scheme: dark)', color: '#000000' }] };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={hanken.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: paintFirst }} /></head>
      <body>{children}</body>
    </html>
  );
}
