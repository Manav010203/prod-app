
import { prisma } from "@/app/utils/db";
import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.passwordHash) return null;

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.username,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      // If user signs up via Google and doesn't exist yet
      if (!existingUser && user.name) {
        await prisma.user.create({
          data: {
            email: user.email,
            username: user.name,
            role: null,
          },
        });
      }

      return true;
    },
     async jwt({ token, user }) {
    // First time user logs in
    if (user) {
      token.id = user.id;
      token.role = user.role;
    }
    console.log(token);
    return token;
  },

    async session({ session }) {
      if (!session?.user?.email) return session;

      const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
      });

      if (dbUser) {
        session.user.id = dbUser.id.toString();
        session.user.role = dbUser.role;
      }
      console.log(session);
      return session;
    },
  },
  // async jwt({ token, user }) {
  //   // First time user logs in
  //   if (user) {
  //     token.id = user.id;
  //     token.role = user.role;
  //   }
  //   return token;
  // },

  // async session({ session, token }) {
  //   if (token) {
  //     session.user.id = token.id;
  //     session.user.role = token.role;
  //   }
  //   return session;
  // },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

// App Router exports
export const GET = handler;
export const POST = handler;
