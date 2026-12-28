import type { NextAuthConfig } from 'next-auth';
import type { UserRole } from '@/types/domain';

/**
 * Edge-safe Auth.js v5 configuration.
 * MUST NOT import mongoose, mongodb-memory-server, or bcryptjs.
 */
export const authConfig = {
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== 'production' ? 'nakhonfit-dev-only-change-in-production' : undefined),
  trustHost: true,
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: '/login',
  },
  providers: [],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id ?? token.sub ?? '';
        token.role = (user.role as UserRole | undefined) ?? 'USER';
      }
      if (trigger === 'update' && session?.user) {
        if (session.user.name) token.name = session.user.name;
        if (session.user.image) token.picture = session.user.image;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string | undefined) ?? token.sub ?? '';
        session.user.role = (token.role as UserRole | undefined) ?? 'USER';
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const pathname = nextUrl.pathname;
      const isLoggedIn = Boolean(auth?.user);
      const role = auth?.user?.role;

      if (pathname.startsWith('/account')) {
        return isLoggedIn;
      }

      if (pathname.startsWith('/partner')) {
        if (!isLoggedIn) return false;
        if (role !== 'GYM_OWNER' && role !== 'ADMIN') {
          return Response.redirect(new URL('/account?error=forbidden', nextUrl));
        }
        return true;
      }

      if (pathname.startsWith('/admin')) {
        if (!isLoggedIn) return false;
        if (role !== 'ADMIN') {
          return Response.redirect(new URL('/account?error=forbidden', nextUrl));
        }
        return true;
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
