import { Resume, resumeMeta } from '@/components/Resume';

export const metadata = resumeMeta(1);

export default function Page() {
  return <Resume version={1} />;
}
