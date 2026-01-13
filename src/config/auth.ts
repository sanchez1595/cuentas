export const authConfig = {
  // OTP Configuration
  otp: {
    required: true, // Toggle to make OTP verification mandatory after signup
    length: 6,
    expirationMinutes: 10,
  },

  // Social Providers
  providers: {
    google: {
      enabled: true,
      name: 'Google',
    },
    github: {
      enabled: true,
      name: 'GitHub',
    },
  },

  // Branding
  branding: {
    name: 'Marketing Hub',
    logoUrl: '/logo.svg',
  },

  // Auth Pages Background
  coverImage: {
    src: '/images/auth-cover.svg',
    alt: 'Authentication background',
  },

  // Routes
  routes: {
    login: '/login',
    signup: '/signup',
    verify: '/verify',
    dashboard: '/dashboard',
    forgotPassword: '/forgot-password',
  },
} as const;

export type AuthConfig = typeof authConfig;
