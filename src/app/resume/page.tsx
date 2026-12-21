import { Resume, resumeMeta } from '@/components/Resume';

export const metadata = resumeMeta(0);

export default function Page() {
  return <Resume version={0} />;
}
