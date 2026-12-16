// The sitemap lists the home page and every project that has its own page, so it
// updates itself when a project file is added or its write-up is removed.
import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const projects = (await getCollection('projects')).filter((project) => project.body?.trim());
  const paths = ['/', ...projects.map((project) => `/projects/${project.id}/`)];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
