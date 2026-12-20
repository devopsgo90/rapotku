import type { NextAuthConfig } from "next-auth";

// Konfigurasi yang aman untuk edge middleware (tanpa dependensi node-only
// seperti prisma/bcrypt). Provider Credentials ditambahkan di src/auth.ts.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: "ADMIN" | "USER" }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "USER";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
