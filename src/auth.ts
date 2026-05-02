import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const adminEmails =
  process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean) ?? [];

async function upsertOAuthUser(email: string, name: string, image?: string | null) {
  await connectDB();
  const em = email.toLowerCase();
  const role = adminEmails.includes(em) ? ("ADMIN" as const) : ("USER" as const);
  let doc = await User.findOne({ email: em });
  if (!doc) {
    doc = await User.create({
      email: em,
      name: name || em.split("@")[0],
      image: image ?? null,
      passwordHash: null,
      role,
    });
    return doc;
  }
  doc.name = name || doc.name;
  if (image) doc.image = image;
  if (adminEmails.includes(em)) doc.role = "ADMIN";
  await doc.save();
  return doc;
}

const googleProvider =
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
    ? Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
      })
    : null;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        await connectDB();
        const user = await User.findOne({ email: String(credentials.email).toLowerCase() });
        if (!user?.passwordHash) return null;
        const ok = await bcrypt.compare(String(credentials.password), user.passwordHash);
        if (!ok) return null;
        if (adminEmails.includes(user.email.toLowerCase()) && user.role !== "ADMIN") {
          user.role = "ADMIN";
          await user.save();
        }
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image ?? undefined,
          role: user.role,
        };
      },
    }),
    ...(googleProvider ? [googleProvider] : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await upsertOAuthUser(user.email, user.name ?? user.email, user.image);
      }
      return true;
    },
    async jwt({ token, user, account }) {
      const email = (user?.email ?? token.email)?.toLowerCase();
      if (email) {
        await connectDB();
        const doc = await User.findOne({ email });
        if (doc) {
          token.id = doc._id.toString();
          token.role = doc.role;
        }
      }
      if (user && account?.provider === "credentials" && "role" in user && user.role) {
        token.role = user.role as "USER" | "ADMIN";
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? token.sub ?? "";
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
      }
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
});
