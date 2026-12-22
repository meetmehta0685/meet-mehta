import '@ui-sdk/core/web.css';
import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { Feel } from '@/components/Feel';
import { siteUrl } from '@/data/url';
import './globals.css';

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--sans' });

const title = 'Meet Mehta: full-stack developer in Ahmedabad';
const description = 'Full-stack developer building web apps in Next.js and backend systems in Go. Open to full-stack and SDE roles.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { type: 'website', title, description, images: ['/share.jpg'] },
  twitter: { card: 'summary_large_image' },
  /* raise v when the icon changes: browsers hold on to old tab icons */
  icons: { icon: '/favicon.svg?v=3', apple: '/apple-touch-icon.png?v=3' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'dark', themeColor: '#000000' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body>{children}<Feel /></body>
    </html>
  );
}
