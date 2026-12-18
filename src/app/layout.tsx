import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { SearchDock } from '@/components/SearchDock';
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

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'light dark' };

/* Runs before first paint, so a saved theme or project view never flashes the other one. */
const restore = `try{var d=document.documentElement.dataset,t=localStorage.getItem('theme'),v=localStorage.getItem('view');if(t==='light'||t==='dark')d.theme=t;if(v==='list')d.view=v}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restore }} /></head>
      <body className={hanken.className}>{children}<SearchDock /></body>
    </html>
  );
}
