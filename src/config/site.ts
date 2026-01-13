/**
 * Site Configuration
 *
 * Central configuration for site metadata, SEO, and branding.
 * This configuration is used throughout the application for consistent branding
 * and proper SEO optimization.
 */

export const siteConfig = {
  // ============================================================================
  // Basic Information
  // ============================================================================
  name: 'Marketing Hub',
  description:
    'Centralized marketing management platform for campaigns, analytics, and team collaboration. Streamline your marketing workflow with powerful tools and insights.',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

  // ============================================================================
  // SEO & Metadata
  // ============================================================================
  ogImage: '/og-image.png',
  keywords: [
    'marketing',
    'analytics',
    'campaigns',
    'marketing automation',
    'marketing dashboard',
    'marketing analytics',
    'campaign management',
    'team collaboration',
    'marketing insights',
    'digital marketing',
  ],

  // ============================================================================
  // Social Media
  // ============================================================================
  twitter: {
    creator: '@marketinghub',
    site: '@marketinghub',
  },

  // ============================================================================
  // External Links
  // ============================================================================
  links: {
    twitter: 'https://twitter.com/marketinghub',
    github: 'https://github.com/marketinghub',
    linkedin: 'https://linkedin.com/company/marketinghub',
    docs: '/docs',
    support: '/support',
  },

  // ============================================================================
  // Locale & Language
  // ============================================================================
  locale: 'es_CO',
  language: 'es',

  // ============================================================================
  // Company Information
  // ============================================================================
  company: {
    name: 'Marketing Hub',
    email: 'hello@marketinghub.com',
    address: 'Medellin, Colombia',
  },

  // ============================================================================
  // Feature Flags
  // ============================================================================
  features: {
    analytics: true,
    campaigns: true,
    teamCollaboration: true,
    emailMarketing: true,
    socialMedia: true,
    reporting: true,
  },
} as const;

/**
 * Type for the site configuration object
 */
export type SiteConfig = typeof siteConfig;
