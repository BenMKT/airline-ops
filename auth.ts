import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { USE_MOCK_DB, getUserByEmail } from "@/lib/data/repository";

const hasGoogleOAuth =
  Boolean(process.env.AUTH_GOOGLE_ID) && Boolean(process.env.AUTH_GOOGLE_SECRET);
const hasMicrosoftOAuth =
  Boolean(process.env.AUTH_AZURE_AD_CLIENT_ID) &&
  Boolean(process.env.AUTH_AZURE_AD_CLIENT_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: hasGoogleOAuth || hasMicrosoftOAuth ? PrismaAdapter(prisma) : undefined,
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await getUserByEmail(String(credentials.email));
        if (!user) return null;

        // In mock mode there is no password hash; accept the demo credentials.
        if (!USE_MOCK_DB) {
          if (!user.passwordHash) return null;
          const valid = await bcrypt.compare(
            String(credentials.password),
            user.passwordHash
          );
          if (!valid) return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.photoUrl || user.image,
        };
      },
    }),
    ...(hasGoogleOAuth
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID!,
            clientSecret: process.env.AUTH_GOOGLE_SECRET!,
          }),
        ]
      : []),
    ...(hasMicrosoftOAuth
      ? [
          MicrosoftEntraID({
            clientId: process.env.AUTH_AZURE_AD_CLIENT_ID!,
            clientSecret: process.env.AUTH_AZURE_AD_CLIENT_SECRET!,
            issuer: `https://login.microsoftonline.com/${process.env.AUTH_AZURE_AD_TENANT_ID || "common"}/v2.0`,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const dbUser = await getUserByEmail(user.email!);
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.employeeId = dbUser.employeeId;
          token.station = dbUser.station;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.employeeId = token.employeeId as string;
        session.user.station = token.station as string;
      }
      return session;
    },
  },
});
