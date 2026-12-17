import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site';

export const GET: APIRoute = () => {
  if (siteConfig.allowIndexing && siteConfig.siteUrl) {
    const body = [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${siteConfig.siteUrl}/sitemap-index.xml`,
      '',
    ].join('\n');

    return new Response(body, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }

  const body = ['User-agent: *', 'Disallow: /', ''].join('\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
