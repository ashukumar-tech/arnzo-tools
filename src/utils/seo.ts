import { BRAND_INFO } from '@/src/data/brand';
import { CATEGORY_MAP, categoryToSlug } from '@/src/data/categories';
import { getHubFaqs } from '@/src/data/hubFaqs';
import type { HydratedToolDetails, ToolCategory, ToolDefinition } from '@/src/types/tool';
import type { DiscoveryCategory } from '@/src/data/discoveryCategories';
import { getToolMetaDescription, getToolTitle } from '@/src/utils/toolHead';

export const SITE_NAME = BRAND_INFO.platformName;
export const DEFAULT_SITE_ORIGIN = BRAND_INFO.platformUrl;

export type EditorialPageType = 'about' | 'ecosystem' | 'privacy' | 'contact';

export interface SeoPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  jsonLd: Record<string, unknown>[];
}

function buildOrganizationEntity(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': BRAND_INFO.organizationId,
    name: BRAND_INFO.parentName,
    legalName: BRAND_INFO.organizationName,
    url: `${BRAND_INFO.parentUrl}/`,
    logo: BRAND_INFO.officialLogoUrl,
    email: BRAND_INFO.contactEmail,
    founder: { '@id': 'https://arnzo.com/#founder' },
    sameAs: [
      'https://github.com/ashukumar-tech',
      'https://arnzo.com/',
      'https://gamesinfo.arnzo.com/',
      'https://movies.arnzo.com/',
      'https://cinema.arnzo.com/',
      'https://json-formatter.arnzo.com/',
    ],
  };
}

function buildFounderEntity(): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': 'https://arnzo.com/#founder',
    name: 'Ashu Kumar',
    alternateName: 'Ashu Kumar Pandey',
    jobTitle: 'Founder & Software Engineer',
    description:
      'Ashu Kumar is a New Delhi software engineer and founder of ARNZO Technologies, building client-side browser utilities, SaaS products, and web platforms.',
    url: 'https://arnzo.com/about',
    worksFor: { '@id': BRAND_INFO.organizationId },
    knowsAbout: ['Software Engineering', 'Browser Utilities', 'Web Performance', 'Technical SEO'],
    sameAs: ['https://github.com/ashukumar-tech'],
  };
}

function buildWebsiteEntity(origin: string): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: BRAND_INFO.platformName,
    description:
      'Free client-side browser utilities by ARNZO for image processing, unit conversion, calculators, developer codecs, text formatting, and business math.',
    inLanguage: 'en',
    publisher: { '@id': BRAND_INFO.organizationId },
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schemas: Record<string, unknown>[]): void {
  const existing = document.head.querySelectorAll('script[data-arnzo-jsonld="true"]');
  existing.forEach((node) => node.remove());

  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-arnzo-jsonld', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function applyDocumentSeo(payload: SeoPayload): void {
  document.title = payload.title;
  upsertMeta('name', 'description', payload.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', payload.title);
  upsertMeta('property', 'og:description', payload.description);
  upsertMeta('property', 'og:url', payload.canonicalUrl);
  upsertMeta('property', 'og:image', BRAND_INFO.officialLogoUrl);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', payload.title);
  upsertMeta('name', 'twitter:description', payload.description);
  upsertMeta('name', 'twitter:image', BRAND_INFO.officialLogoUrl);
  upsertCanonical(payload.canonicalUrl);
  upsertJsonLd(payload.jsonLd);
}

function wrapCleanDescription(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const base = (lastSpace > 100 ? slice.slice(0, lastSpace) : slice)
    .replace(/\b(and|or|with|for|on|in|to|of|the|a|an)$/i, '')
    .replace(/[,;:\s.]+$/, '');
  return `${base}.`;
}

export function buildHubSeo(
  totalTools: number,
  categoryLabel: ToolCategory | null,
  originOverride?: string,
  pathnameOverride?: string,
): SeoPayload {
  const rawOrigin =
    originOverride ??
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : DEFAULT_SITE_ORIGIN);
  const origin = rawOrigin.replace(/\/+$/, '');

  const categoryMeta = categoryLabel ? CATEGORY_MAP[categoryLabel] : null;
  const normalizedPath = categoryMeta
    ? `/category/${categoryMeta.slug}`
    : (pathnameOverride ?? (typeof window !== 'undefined' ? window.location.pathname : '/')).replace(
        /\/+$/,
        '',
      ) || '/';
  const canonicalUrl = `${origin}${normalizedPath === '/' ? '/' : normalizedPath}`;

  const title = categoryMeta
    ? `${categoryMeta.name} Tools – ${SITE_NAME}`
    : `${SITE_NAME} – ${totalTools}+ Free Client-Side Browser Tools`;
  const description = categoryMeta
    ? wrapCleanDescription(`${categoryMeta.headline} ${categoryMeta.description}`, 158)
    : `Access ${totalTools}+ fast client-side image, unit converter, calculator, developer, text, CSS, security, and business utilities by ARNZO in your browser.`;

  const collectionName = categoryMeta ? `${categoryMeta.name} Tools` : SITE_NAME;
  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: SITE_NAME,
      item: `${origin}/`,
    },
  ];
  if (categoryMeta) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: categoryMeta.name,
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    buildOrganizationEntity(),
    buildFounderEntity(),
    buildWebsiteEntity(origin),
    {
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: collectionName,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      publisher: { '@id': BRAND_INFO.organizationId },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  // Emit FAQPage schema only on the root homepage where HubFaqSection is rendered visibly
  if (!categoryMeta) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: getHubFaqs(totalTools).map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    title,
    description,
    canonicalUrl,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@graph': graph,
      },
    ],
  };
}


export function buildBrowseCategorySeo(category: DiscoveryCategory, toolCount: number, originOverride?: string): SeoPayload {
  const rawOrigin = originOverride ?? (typeof window !== 'undefined' && window.location.origin ? window.location.origin : DEFAULT_SITE_ORIGIN);
  const origin = rawOrigin.replace(/\/+$/, '');
  const canonicalUrl = origin + '/browse/' + category.slug;
  const title = category.name + ' Tools (' + toolCount.toLocaleString() + ') – ' + SITE_NAME;
  const description = wrapCleanDescription(category.description + ' Browse ' + toolCount.toLocaleString() + ' related tools in ' + SITE_NAME + '.', 158);
  const graph: Record<string, unknown>[] = [
    buildOrganizationEntity(),
    buildFounderEntity(),
    buildWebsiteEntity(origin),
    { '@type': 'CollectionPage', '@id': canonicalUrl + '#webpage', url: canonicalUrl, name: category.name + ' Tools', description, isPartOf: { '@id': origin + '/#website' }, publisher: { '@id': BRAND_INFO.organizationId } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: category.name, item: canonicalUrl },
    ]},
  ];
  return { title, description, canonicalUrl, jsonLd: [{ '@context': 'https://schema.org', '@graph': graph }] };
}

export function buildToolSeo(
  tool: ToolDefinition,
  details?: HydratedToolDetails,
  originOverride?: string,
): SeoPayload {
  const rawOrigin =
    originOverride ??
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : DEFAULT_SITE_ORIGIN);
  const origin = rawOrigin.replace(/\/+$/, '');
  const canonicalUrl = `${origin}/tools/${tool.slug}`;

  const title = details?.title ?? getToolTitle(tool);
  const description = details?.metaDescription ?? getToolMetaDescription(tool);
  const abstractText = details?.aeoQuickAnswer ?? tool.shortDescription;
  const categorySlug = categoryToSlug(tool.category);

  const lastReviewed = tool.lastReviewed ?? tool.editorial?.lastReviewed ?? details?.lastReviewed;
  const webAppNode: Record<string, unknown> = {
    '@type': 'WebApplication',
    '@id': `${canonicalUrl}#app`,
    name: tool.name,
    url: canonicalUrl,
    applicationCategory:
      tool.category === 'Business & Operations' ? 'BusinessApplication' : 'UtilitiesApplication',
    operatingSystem: 'All',
    isAccessibleForFree: true,
    description,
    abstract: abstractText,
    isPartOf: { '@id': `${origin}/#website` },
    publisher: { '@id': BRAND_INFO.organizationId },
    provider: { '@id': BRAND_INFO.organizationId },
  };
  if (lastReviewed) {
    webAppNode.dateModified = lastReviewed;
    webAppNode.author = { '@type': 'Organization', '@id': BRAND_INFO.organizationId };
  }

  const graph: Record<string, unknown>[] = [
    buildOrganizationEntity(),
    buildFounderEntity(),
    buildWebsiteEntity(origin),
    webAppNode,
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          item: `${origin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.category,
          item: `${origin}/category/${categorySlug}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tool.name,
          item: canonicalUrl,
        },
      ],
    },
  ];

  if (details && details.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: details.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  if (details && details.howToSteps.length > 0) {
    graph.push({
      '@type': 'HowTo',
      name: `How to use ${tool.name}`,
      description: tool.shortDescription,
      step: details.howToSteps.map((stepText, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: `Step ${idx + 1}`,
        text: stepText,
      })),
    });
  }

  return {
    title,
    description,
    canonicalUrl,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@graph': graph,
      },
    ],
  };
}

export function buildEditorialPageSeo(
  page: EditorialPageType,
  totalTools: number,
  originOverride?: string,
): SeoPayload {
  const origin =
    originOverride ??
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : DEFAULT_SITE_ORIGIN);

  const metaByPage: Record<
    EditorialPageType,
    { path: string; title: string; description: string; breadcrumb: string; schemaType: string }
  > = {
    about: {
      path: '/about',
      title: `About ARNZO & ${SITE_NAME} – Digital Utility Engineering`,
      description: `Learn how ARNZO (arnzo.com) builds practical browser utilities, focused SaaS software, and client-side web tools across ${SITE_NAME}.`,
      breadcrumb: 'About ARNZO',
      schemaType: 'AboutPage',
    },
    ecosystem: {
      path: '/ecosystem',
      title: `ARNZO Ecosystem – Verified Products & Utility Subdomains`,
      description: `Explore verified web utilities and software products built by ARNZO, including ${SITE_NAME}, PDF Tools, JSON Formatter, DealNest NCR, and Typing Hacker Lab.`,
      breadcrumb: 'Ecosystem',
      schemaType: 'CollectionPage',
    },
    privacy: {
      path: '/privacy',
      title: `Privacy Policy & Tool Processing Audit – ${SITE_NAME}`,
      description: `Transparent privacy policy and processing classification across all ${totalTools} utilities on ${SITE_NAME}, covering file handling, storage, fonts, and Cloudflare edge hosting.`,
      breadcrumb: 'Privacy Policy',
      schemaType: 'WebPage',
    },
    contact: {
      path: '/contact',
      title: `Contact ARNZO – Support, Feedback & Project Inquiries`,
      description: `Contact the ARNZO team via ${BRAND_INFO.contactEmail} or arnzo.com/contact to report a utility bug, suggest improvements, or discuss software development.`,
      breadcrumb: 'Contact',
      schemaType: 'ContactPage',
    },
  };

  const info = metaByPage[page];
  const canonicalUrl = `${origin}${info.path}`;

  const pageEntity: Record<string, unknown> = {
    '@type': info.schemaType,
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: info.title,
    description: info.description,
    isPartOf: { '@id': `${origin}/#website` },
    publisher: { '@id': BRAND_INFO.organizationId },
  };
  if (page === 'about' || page === 'ecosystem') {
    pageEntity.about = { '@id': BRAND_INFO.organizationId };
  }
  if (page === 'contact') {
    pageEntity.mainEntity = { '@id': BRAND_INFO.organizationId };
  }

  return {
    title: info.title,
    description: info.description,
    canonicalUrl,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrganizationEntity(),
          buildWebsiteEntity(origin),
          pageEntity,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: SITE_NAME,
                item: `${origin}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: info.breadcrumb,
                item: canonicalUrl,
              },
            ],
          },
        ],
      },
    ],
  };
}
