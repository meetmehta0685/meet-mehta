import type { Metadata } from 'next';
import { Button } from '@ui-sdk/react/button';
import { Footer, Header } from '@/components/Chrome';
import { Lost } from '@/components/Lost';
import { Flush } from '@/components/Flush';

export const metadata: Metadata = { title: 'Page not found: Meet Mehta' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap lost">
        <h1><Flush>This page does not exist</Flush></h1>
        <Lost />
        <p className="actions"><Button render={<a href="/" />}>See the home page</Button></p>
      </main>
      <Footer />
    </>
  );
}
