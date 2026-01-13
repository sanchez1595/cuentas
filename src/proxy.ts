import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

/**
 * Proxy handler for Next.js 16+
 * Replaces deprecated middleware.ts
 *
 * This runs before routes are rendered, providing:
 * - Route protection (redirect unauthenticated users)
 * - Auth route guards (redirect authenticated users away from login/signup)
 */
export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
