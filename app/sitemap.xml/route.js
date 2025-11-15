import { CATEGORIES } from '../../src/lib/categories';
import { COUNTRIES } from '../../src/lib/constants';

export const dynamic = 'force-static';

export async function GET() {
  const base = 'https://invensislearning.com';
  const now = new Date().toISOString();
  const urls = [
    { url: base, priority: 1.0 },
    { url: `${base}/courses`, priority: 0.9 },
  ];

  CATEGORIES.forEach(cat => {
    urls.push({ url: `${base}/${cat}`, priority: 0.8 });
    COUNTRIES.forEach(c => {
      urls.push({ url: `${base}/${c}/${cat}`, priority: 0.7 });
    });
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `
  <url>
    <loc>${u.url}</loc>
    <lastmod>${now}</lastmod>
    <priority>${u.priority}</priority>
  </url>`).join('')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml' },
  });
}