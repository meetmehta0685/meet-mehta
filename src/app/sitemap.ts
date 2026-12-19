import type { MetadataRoute } from 'next';
import { projects } from '@/data/site';
import { siteUrl } from '@/data/url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...projects.map((p) => `/work/${p.slug}/`)].map((path) => ({ url: siteUrl + path }));
}
