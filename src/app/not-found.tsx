import { Header } from '@/components/Chrome';

export default function NotFound() {
  return (
    <>
      <Header base="/" />
      <main id="main" className="wrap lost">
        <h1>This page does not exist</h1>
        <p>The link may be old. The projects are all on the home page.</p>
        <p className="actions"><a className="btn" href="/">See the home page</a></p>
      </main>
    </>
  );
}
