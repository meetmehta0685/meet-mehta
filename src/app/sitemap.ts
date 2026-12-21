import type { MetadataRoute } from 'next';
import { person, projects } from '@/data/site';
import { siteUrl } from '@/data/url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...person.resumes.map((r) => r.href), ...projects.map((p) => `/work/${p.slug}/`)].map((path) => ({ url: siteUrl + path }));
}
