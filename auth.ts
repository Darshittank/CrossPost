import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  callbacks: {
    signIn: ({ profile }) =>
      profile?.email_verified === true && !!process.env.ALLOWED_EMAIL && profile.email?.toLowerCase() === process.env.ALLOWED_EMAIL.toLowerCase(),
    async jwt({ token, user }) {
      if (user?.email) {
        const row = await prisma.user.upsert({ where: { email: user.email }, update: {}, create: { email: user.email } });
        token.uid = row.id;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.uid as string;
      return session;
    },
  },
});
