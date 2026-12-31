import { cache } from "react";
import { isValidObjectId } from "mongoose";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

const getSessionUser = cache(async (id: string) => {
  if (!isValidObjectId(id)) return null;
  await connectToDatabase();
  return User.findById(id).select("name surname avatar isSeller").lean();
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string")
          return null;

        await connectToDatabase();
        const user = await User.findOne({
          email: email.trim().toLowerCase(),
        }).lean();
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return {
          id: String(user._id),
          name: `${user.name} ${user.surname}`.trim(),
          email: user.email,
          image: user.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      const user = token.sub ? await getSessionUser(token.sub) : null;

      if (!user || !token.sub) {
        return { ...session, user: undefined } as unknown as typeof session;
      }

      if (session.user) {
        session.user.id = token.sub;
        session.user.name = `${user.name} ${user.surname}`.trim();
        session.user.image = user.avatar ?? "";
        session.user.isSeller = Boolean(user.isSeller);
      }
      return session;
    },
  },
});
