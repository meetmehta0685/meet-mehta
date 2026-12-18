import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const hanken = Hanken_Grotesk({ subsets: ['latin'], display: 'swap' });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = 'Meet Mehta: full-stack developer in Ahmedabad';
const description = 'Full-stack developer building web apps in Next.js and backend systems in Go. Open to full-stack and SDE roles.';

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title,
  description,
  openGraph: { type: 'website', title, description, images: ['/share.jpg'] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#a3abaf' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className={hanken.className}>{children}</body></html>;
}
