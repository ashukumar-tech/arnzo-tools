import { LEGACY_TOOL_REDIRECTS, VALID_TOOL_SLUGS } from '../legacyRedirects';

interface PagesContext {
  request: Request;
  params: { slug?: string | string[] };
  next: () => Promise<Response>;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const rawSlug = Array.isArray(context.params.slug)
    ? context.params.slug.join('/')
    : (context.params.slug ?? '');
  const slug = decodeURIComponent(rawSlug).replace(/\/+$/, '');

  const redirectTarget = LEGACY_TOOL_REDIRECTS[slug];
  if (redirectTarget) {
    const url = new URL(context.request.url);
    return Response.redirect(`${url.origin}/tools/${redirectTarget}`, 301);
  }

  if (!VALID_TOOL_SLUGS.has(slug)) {
    return new Response('Tool not found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'x-robots-tag': 'noindex',
      },
    });
  }

  return context.next();
}

export const onRequestHead = onRequestGet;
