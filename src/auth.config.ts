import type { NextAuthConfig } from 'next-auth';

/**
 * Auth configuration that can run in the proxy (no Node.js APIs).
 * Contains route protection logic via the `authorized` callback.
 */
export const authConfig = {
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      // Protected routes - require authentication
      const protectedRoutes = ['/dashboard', '/settings', '/profile'];
      const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

      // Auth routes - redirect to dashboard if already logged in
      const authRoutes = ['/login', '/signup', '/forgot-password'];
      const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

      // Protect dashboard and other protected routes
      if (isProtectedRoute) {
        if (isLoggedIn) return true;
        return false; // Redirects to signIn page
      }

      // Redirect logged-in users away from auth pages
      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL('/dashboard', nextUrl));
      }

      return true;
    },
  },
  providers: [], // Providers are added in auth.ts (requires Node.js APIs)
} satisfies NextAuthConfig;
