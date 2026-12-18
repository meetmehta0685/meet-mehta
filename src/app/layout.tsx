import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Hanken_Grotesk, Newsreader, Oooh_Baby } from 'next/font/google';
import type { ReactNode } from 'react';
import { SearchDock } from '@/components/SearchDock';
import './globals.css';

const hanken = Hanken_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--sans' });
const newsreader = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--serif' });
const geist = Geist_Mono({ subsets: ['latin'], variable: '--mono' });
const baby = Oooh_Baby({ subsets: ['latin'], weight: '400', variable: '--script' });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = 'Meet Mehta: full-stack developer in Ahmedabad';
const description = 'Full-stack developer building web apps in Next.js and backend systems in Go. Open to full-stack and SDE roles.';

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title,
  description,
  openGraph: { type: 'website', title, description, images: ['/share.jpg'] },
  twitter: { card: 'summary_large_image' },
  /* raise v when the icon changes: browsers hold on to old tab icons */
  icons: { icon: '/favicon.svg?v=2', apple: '/apple-touch-icon.png?v=2' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'dark light' };

/* Runs before first paint, so a saved theme never flashes the other one. */
const restore = `try{var d=document.documentElement.dataset,t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restore }} /></head>
      <body className={`${hanken.className} ${newsreader.variable} ${geist.variable} ${baby.variable}`}>{children}<SearchDock /></body>
    </html>
  );
}
