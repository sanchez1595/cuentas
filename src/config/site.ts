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
  name: 'Cuentas',
  description:
    'Finanzas Personales',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

  // ============================================================================
  // SEO & Metadata
  // ============================================================================
  ogImage: '/og-image.png',
  keywords: [
    'finanzas personales',
    'presupuesto',
    'gastos',
    'ingresos',
    'ahorro',
    'cuentas',
    'dinero',
    'control financiero',
    'gestión financiera',
  ],

  // ============================================================================
  // Social Media
  // ============================================================================
  twitter: {
    creator: '@cuentas',
    site: '@cuentas',
  },

  // ============================================================================
  // External Links
  // ============================================================================
  links: {
    twitter: '',
    github: '',
    linkedin: '',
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
    name: 'Cuentas',
    email: 'zamir@cuentas.local',
    address: 'Medellin, Colombia',
  },

  // ============================================================================
  // Feature Flags
  // ============================================================================
  features: {
    analytics: true,
    campaigns: false,
    teamCollaboration: false,
    emailMarketing: false,
    socialMedia: false,
    reporting: true,
  },
} as const;

/**
 * Type for the site configuration object
 */
export type SiteConfig = typeof siteConfig;
