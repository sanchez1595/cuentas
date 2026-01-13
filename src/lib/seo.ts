import type { Metadata } from 'next';

import { siteConfig } from '@/config/site';

/**
 * SEO Utilities for Next.js Metadata API
 *
 * Provides type-safe metadata generation with sensible defaults
 * following Open Graph and Twitter Card best practices.
 */

// ============================================================================
// Types
// ============================================================================

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
  canonical?: string;
}

export interface PageSEOProps {
  title: string;
  description?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
  canonical?: string;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
}

// ============================================================================
// Default Metadata Configuration
// ============================================================================

/**
 * Default OpenGraph configuration
 */
export const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  locale: 'es_CO',
  url: siteConfig.url,
  siteName: siteConfig.name,
  title: siteConfig.name,
  description: siteConfig.description,
  images: [
    {
      url: siteConfig.ogImage,
      width: 1200,
      height: 630,
      alt: siteConfig.name,
    },
  ],
};

/**
 * Default Twitter Card configuration
 */
export const defaultTwitter: Metadata['twitter'] = {
  card: 'summary_large_image',
  title: siteConfig.name,
  description: siteConfig.description,
  images: [siteConfig.ogImage],
  creator: siteConfig.twitter.creator,
  site: siteConfig.twitter.site,
};

/**
 * Base metadata configuration applied to all pages
 */
export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: defaultOpenGraph,
  twitter: defaultTwitter,
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

// ============================================================================
// Metadata Generator Functions
// ============================================================================

/**
 * Generates page-specific metadata with proper defaults
 *
 * @example
 * ```ts
 * // In a page.tsx file
 * export const metadata = generateMetadata({
 *   title: 'Dashboard',
 *   description: 'View your marketing analytics',
 * });
 * ```
 */
export function generateMetadata(props: PageSEOProps): Metadata {
  const {
    title,
    description = siteConfig.description,
    keywords = siteConfig.keywords,
    image = siteConfig.ogImage,
    noIndex = false,
    canonical,
    type = 'website',
    publishedTime,
    modifiedTime,
    authors,
    section,
    tags,
  } = props;

  const metadata: Metadata = {
    title,
    description,
    keywords: keywords ? [...keywords] : undefined,
    alternates: canonical ? { canonical } : undefined,
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : undefined,
    openGraph: {
      title,
      description,
      url: canonical || siteConfig.url,
      siteName: siteConfig.name,
      locale: 'es_CO',
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === 'article' && {
        publishedTime,
        modifiedTime,
        authors,
        section,
        tags,
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
      creator: siteConfig.twitter.creator,
      site: siteConfig.twitter.site,
    },
  };

  return metadata;
}

/**
 * Generates metadata for article/blog pages
 *
 * @example
 * ```ts
 * export const metadata = generateArticleMetadata({
 *   title: 'How to Improve Your SEO',
 *   description: 'Learn the best practices for SEO...',
 *   publishedTime: '2024-01-15T00:00:00Z',
 *   authors: ['John Doe'],
 *   tags: ['SEO', 'Marketing'],
 * });
 * ```
 */
export function generateArticleMetadata(
  props: Omit<PageSEOProps, 'type'> & {
    publishedTime: string;
    modifiedTime?: string;
    authors?: string[];
    section?: string;
    tags?: string[];
  }
): Metadata {
  return generateMetadata({
    ...props,
    type: 'article',
  });
}

/**
 * Generates JSON-LD structured data for organization
 *
 * @example
 * ```tsx
 * <script
 *   type="application/ld+json"
 *   dangerouslySetInnerHTML={{
 *     __html: JSON.stringify(generateOrganizationSchema()),
 *   }}
 * />
 * ```
 */
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    sameAs: [
      siteConfig.links.twitter,
      siteConfig.links.github,
      siteConfig.links.linkedin,
    ].filter(Boolean),
  };
}

/**
 * Generates JSON-LD structured data for a webpage
 *
 * @example
 * ```tsx
 * <script
 *   type="application/ld+json"
 *   dangerouslySetInnerHTML={{
 *     __html: JSON.stringify(generateWebPageSchema({
 *       title: 'Dashboard',
 *       description: 'View your analytics',
 *       url: '/dashboard',
 *     })),
 *   }}
 * />
 * ```
 */
export function generateWebPageSchema(props: {
  title: string;
  description: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: props.title,
    description: props.description,
    url: `${siteConfig.url}${props.url}`,
    isPartOf: {
      '@type': 'WebSite',
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };
}

/**
 * Generates JSON-LD breadcrumb structured data
 *
 * @example
 * ```tsx
 * const breadcrumbs = [
 *   { name: 'Home', url: '/' },
 *   { name: 'Dashboard', url: '/dashboard' },
 *   { name: 'Analytics', url: '/dashboard/analytics' },
 * ];
 *
 * <script
 *   type="application/ld+json"
 *   dangerouslySetInnerHTML={{
 *     __html: JSON.stringify(generateBreadcrumbSchema(breadcrumbs)),
 *   }}
 * />
 * ```
 */
export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
}
