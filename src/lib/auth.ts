import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

class AccountLockedError extends CredentialsSignin {
  code = "account_locked";
}
class EmailNotVerifiedError extends CredentialsSignin {
  code = "email_not_verified";
}
class RateLimitedError extends CredentialsSignin {
  code = "rate_limited";
}
class AdminAccessDeniedError extends CredentialsSignin {
  code = "admin_denied";
}

const ADMIN_ROLE_SET = new Set<Role>([
  Role.SUPER_ADMIN,
  Role.CONTENT_EDITOR,
  Role.REGISTRATION_MANAGER,
  Role.REVIEWER,
]);

const providers = [
  Credentials({
    name: "Email and Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      loginScope: { label: "Scope", type: "text" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email || "").trim().toLowerCase();
      const password = String(credentials?.password || "");
      const loginScope = String(credentials?.loginScope || "user");

      if (!email || !password) return null;

      const rate = checkRateLimit(`login:${email}`, 12, 15 * 60 * 1000);
      if (!rate.allowed) {
        throw new RateLimitedError();
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.passwordHash) {
        return null;
      }

      if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw new AccountLockedError();
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        const nextAttempts = user.failedLoginAttempts + 1;
        const shouldLock = nextAttempts >= 5;
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: nextAttempts,
            lockedUntil: shouldLock ? new Date(Date.now() + 15 * 60 * 1000) : null,
          },
        });
        if (shouldLock) {
          throw new AccountLockedError();
        }
        return null;
      }

      if (!user.emailVerified) {
        throw new EmailNotVerifiedError();
      }

      if (loginScope === "admin" && !ADMIN_ROLE_SET.has(user.role)) {
        throw new AdminAccessDeniedError();
      }

      if (user.failedLoginAttempts > 0 || user.lockedUntil) {
        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, lockedUntil: null },
        });
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    },
  }),
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase();
        const existing = await prisma.user.findUnique({ where: { email } });
        if (!existing) {
          const created = await prisma.user.create({
            data: {
              email,
              name: user.name || email.split("@")[0],
              image: user.image,
              emailVerified: new Date(),
              role: Role.USER,
            },
          });
          user.id = created.id;
          user.role = created.role;
        } else {
          if (!existing.emailVerified) {
            await prisma.user.update({
              where: { id: existing.id },
              data: { emailVerified: new Date() },
            });
          }
          user.id = existing.id;
          user.role = existing.role;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role ?? Role.USER;
      } else if (token.sub && !token.role) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { role: true },
        });
        token.role = dbUser?.role ?? Role.USER;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub || "";
        session.user.role = (token.role as Role) ?? Role.USER;
      }
      return session;
    },
  },
});
