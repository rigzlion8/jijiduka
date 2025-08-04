import NextAuth from "next-auth";
//import { AuthOptions } from 'next-auth';
import CredentialsProvider from "next-auth/providers/credentials";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        const user = await User.findOne({ email: credentials.email });
        if (!user) return null;
        
        const isValid = await bcrypt.compare(credentials.password, user.password);
        return isValid ? user : null;
      }
    })
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    }
  }
};