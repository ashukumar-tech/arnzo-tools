import type { ToolProcessingMode } from '@/src/types/tool';

export interface EcosystemProduct {
  id: string;
  name: string;
  tagline: string;
  purpose: string;
  capabilities: string[];
  audience: string;
  url: string;
  status: 'Live' | 'Active' | 'Coming Soon';
  isCurrentPlatform?: boolean;
  domainLabel: string;
}

export interface VerifiedLink {
  label: string;
  url: string;
}

export const BRAND_INFO = {
  parentName: 'ARNZO',
  organizationName: 'ARNZO Technologies',
  founderName: 'Ashu Kumar',
  platformName: 'ARNZO Tools',
  platformShortName: 'Tools',
  attributionLabel: 'by ARNZO',
  platformUrl: 'https://tools.arnzo.com',
  parentUrl: 'https://arnzo.com',
  organizationId: 'https://arnzo.com/#organization',
  parentWebsiteId: 'https://arnzo.com/#website',
  platformWebsiteId: 'https://tools.arnzo.com/#website',
  officialLogoUrl: 'https://arnzo.com/assets/aistudio/ARNZO_Technology_Logo_0cd5870e.png',
  localLogoPath: '/arnzo-logo.svg',
  contactEmail: import.meta.env?.VITE_CONTACT_EMAIL || 'contact@ranzo.com',
  location: 'New Delhi, India',
  serviceArea: 'New Delhi, Delhi NCR, India, and remote projects',
  copyright: '© 2026 ARNZO Technologies. All rights reserved.',
  tagline:
    'Focused browser utilities for business operations, image work, unit conversion, developer codecs, calculators, text transforms, CSS styling, and cryptography.',
  parentSummary:
    'ARNZO is a New Delhi-based technology and software product studio building business websites, custom CRMs, mobile applications, SaaS products, and focused web utilities.',
  privacyStatement:
    '2,999 of 3,000 published utilities execute locally in your browser without uploading tool inputs to external servers; Local Neural TTS downloads open-source voice model weights over HTTPS while keeping speech synthesis local.',
  parentLinks: {
    home: 'https://arnzo.com/',
    about: 'https://arnzo.com/about',
    products: 'https://arnzo.com/products',
    utilities: 'https://arnzo.com/utilities',
    privacy: 'https://arnzo.com/privacy-policy',
    contact: 'https://arnzo.com/contact',
  },
} as const;

export const PROCESSING_MODE_LABELS: Record<ToolProcessingMode, string> = {
  'client-side': 'Entirely client-side',
  'client-side-network': 'Client-side with external network requests',
  'server-side': 'Server-side',
  'third-party-api': 'Third-party API dependent',
  mixed: 'Mixed processing',
};

export const PROCESSING_MODE_DESCRIPTIONS: Record<ToolProcessingMode, string> = {
  'client-side':
    'Runs completely in browser memory using local Web APIs (Canvas 2D, Web Crypto, or JavaScript). Tool inputs and files stay on your device.',
  'client-side-network':
    'Computation happens in the browser while fetching external reference resources or public endpoints.',
  'server-side':
    'Inputs are sent to an application backend endpoint for server processing.',
  'third-party-api':
    'Inputs are transmitted to an external third-party API provider to produce results.',
  mixed:
    'Combines local browser computation with selective server or external requests.',
};

/**
 * Verified live destinations across the ARNZO product ecosystem.
 * Every external link here has been checked for an active HTTP 200 response
 * on arnzo.com or its live subdomains.
 */
export const ECOSYSTEM_PRODUCTS: EcosystemProduct[] = [
  {
    id: 'arnzo-studio',
    name: 'ARNZO',
    tagline: 'Parent Technology Studio & Digital Solutions',
    purpose:
      'Primary company portal for ARNZO engineering services, custom web platforms, mobile apps, CRM portals, and technical SEO.',
    capabilities: [
      'Business, institutional, and lead-generation website engineering',
      'Custom internal portals, workflow automation, and CRM software',
      'Product discovery, SaaS MVP development, and technical SEO',
    ],
    audience: 'Businesses, founders, and teams in Delhi NCR and remote markets',
    url: 'https://arnzo.com/',
    status: 'Live',
    domainLabel: 'arnzo.com',
  },
  {
    id: 'arnzo-tools',
    name: 'ARNZO Tools',
    tagline: 'Unified Browser Utilities Platform',
    purpose:
      'Focused directory of 3,000+ browser-based utilities designed for immediate, account-free execution inside modern browsers.',
    capabilities: [
      'Accounting, GST, SaaS, HR, logistics, cybersecurity, and AI planning calculators',
      'Client-side Canvas image compression, resizing, conversion, and filtering',
      'Deterministic unit converters, math calculators, CSS builders, and Web Crypto tools',
    ],
    audience: 'Developers, business operators, designers, writers, students, and analysts',
    url: 'https://tools.arnzo.com/',
    status: 'Live',
    isCurrentPlatform: true,
    domainLabel: 'tools.arnzo.com',
  },
  {
    id: 'arnzo-pdf',
    name: 'ARNZO PDF Tools',
    tagline: 'Focused Browser Document Utilities',
    purpose:
      'Dedicated single-purpose PDF subdomain separated from the main studio site for clean, fast document manipulation.',
    capabilities: [
      'Merge, split, compress, and rotate PDF documents directly in the browser',
      'Client-side document page control without sending sensitive files to a queue',
    ],
    audience: 'Teams, students, and office workflows handling local PDF files',
    url: 'https://pdf.arnzo.com/',
    status: 'Live',
    domainLabel: 'pdf.arnzo.com',
  },
  {
    id: 'arnzo-json',
    name: 'ARNZO JSON Formatter',
    tagline: 'Dedicated JSON Format & Validation Workspace',
    purpose:
      'Standalone utility subdomain engineered strictly for inspecting, formatting, minifying, and troubleshooting JSON payloads.',
    capabilities: [
      'Instant JSON pretty-printing, indentation control, and validation checks',
      'Distraction-free single-purpose inspection outside the main directory',
    ],
    audience: 'Backend engineers, frontend developers, and API integrators',
    url: 'https://json-formatter.arnzo.com/',
    status: 'Live',
    domainLabel: 'json-formatter.arnzo.com',
  },
  {
    id: 'dealnest-ncr',
    name: 'DealNest NCR',
    tagline: 'Real Estate CRM & Lead Pipeline Platform',
    purpose:
      'Purpose-built CRM platform designed for real estate brokerages and property advisory teams across Delhi NCR.',
    capabilities: [
      'Property inventory organization and buyer requirement matching',
      'Site-visit tracking, lead follow-ups, and brokerage workflow coordination',
    ],
    audience: 'Real estate consultants, brokers, and property advisory teams',
    url: 'https://dealnest.arnzo.com/',
    status: 'Active',
    domainLabel: 'dealnest.arnzo.com',
  },
  {
    id: 'typing-hacker-lab',
    name: 'Typing Hacker Lab',
    tagline: 'Code, Symbol & Prose Typing Practice Platform',
    purpose:
      'Interactive keyboard training workspace built around code syntax, symbol accuracy, timed drills, and cadence feedback.',
    capabilities: [
      'Focused prose, code-syntax, and special-symbol typing drills',
      'Timed practice sessions with accuracy and speed feedback',
    ],
    audience: 'Software engineers, students, and daily keyboard users',
    url: 'https://arnzo.com/products/typing-hacker-lab',
    status: 'Live',
    domainLabel: 'arnzo.com/products/typing-hacker-lab',
  },
  {
    id: 'gamesinfo',
    name: 'GamesInfo',
    tagline: 'Gaming Guides, News & Walkthroughs Portal',
    purpose:
      'Editorial gaming portal within the ARNZO web network covering guides, walkthroughs, and game updates.',
    capabilities: [
      'Organized gaming guides, mission walkthroughs, and release notes',
      'Dedicated content architecture separated from utility workspaces',
    ],
    audience: 'PC, console, and mobile players seeking structured guides',
    url: 'https://gamesinfo.arnzo.com/',
    status: 'Live',
    domainLabel: 'gamesinfo.arnzo.com',
  },
  {
    id: 'arnzo-dine',
    name: 'ARNZO Dine',
    tagline: 'Restaurant Table & Menu Operations Suite',
    purpose:
      'Planned hospitality software product centered on table coordination, digital QR menus, and kitchen order routing.',
    capabilities: [
      'Table status coordination and floor-plan workflow tools',
      'Digital menu publishing and kitchen order synchronization',
    ],
    audience: 'Restaurants, cafes, and hospitality operators',
    url: 'https://arnzo.com/products/arnxo-dine',
    status: 'Coming Soon',
    domainLabel: 'arnzo.com/products/arnxo-dine',
  },
];
