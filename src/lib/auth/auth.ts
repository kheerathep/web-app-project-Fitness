import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { authConfig } from './auth.config';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models';
import { loginSchema } from '@/lib/validators/auth';
import type { UserRole } from '@/types/domain';

export interface DemoAccountInfo {
  label: string;
  email: string;
  password: string;
  role: UserRole;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccountInfo[] = [
  {
    label: 'Member',
    email: 'user@nakhonfit.demo',
    password: 'Demo@1234',
    role: 'USER',
    description: 'Save favorites, write reviews, track trial passes',
  },
  {
    label: 'Gym Owner',
    email: 'owner@nakhonfit.demo',
    password: 'Demo@1234',
    role: 'GYM_OWNER',
    description: 'Manage gyms, confirm bookings, QR check-in',
  },
  {
    label: 'Admin',
    email: 'admin@nakhonfit.demo',
    password: 'Demo@1234',
    role: 'ADMIN',
    description: 'Moderate submissions, users, platform analytics',
  },
];

const isGoogleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

const providers = [
  Credentials({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      await connectDB();
      const user = await User.findOne({ email: parsed.data.email }).select('+passwordHash');
      if (!user || !user.passwordHash) return null;

      const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!isValid) return null;

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.avatar ?? null,
        role: user.role,
      };
    },
  }),
  ...(isGoogleEnabled
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID!,
          clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        await connectDB();
        const email = user.email.toLowerCase();
        const existing = await User.findOne({ email });
        if (!existing) {
          const created = await User.create({
            name: user.name || email.split('@')[0],
            email,
            role: 'USER',
            provider: 'google',
            avatar: user.image ?? undefined,
          });
          user.id = created._id.toString();
          user.role = created.role;
        } else {
          user.id = existing._id.toString();
          user.role = existing.role;
        }
      }
      return true;
    },
  },
});

export { isGoogleEnabled };
