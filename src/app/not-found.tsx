import type { Metadata } from 'next';
import { Header } from '@/components/Chrome';
import { Lost } from '@/components/Lost';
import { Flush } from '@/components/Loose';

export const metadata: Metadata = { title: 'Page not found: Meet Mehta' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap lost">
        <h1><Flush>This page does not exist</Flush></h1>
        <Lost />
        <p className="actions"><a className="btn" href="/">See the home page</a></p>
      </main>
    </>
  );
}
