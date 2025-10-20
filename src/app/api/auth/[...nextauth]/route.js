import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import User from "@/models/User";
import { verifyPassword } from "@/utils/auth";
import connectDB from "@/utils/connectDB";

export const authOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        const { email, password } = credentials;

        await connectDB();

        if (!email || !password) {
          throw new Error("لطفا اطلاعات معتبر وارد کنید");
        }

        const user = await User.findOne({ email });

        if (!user) throw new Error("لطفا ابتدا حساب کاربری ایجاد کنید");

        const isValid = await verifyPassword(password, user.password);

        if (!isValid) throw new Error("ایمیل یا رمز عبور اشتباه است");

        // ✅ برگرداندن تمام اطلاعات مورد نیاز، از جمله subscription
        return {
          email: user.email,
          name: user.name,
          subscription: user.subscription,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  callbacks: {
    // سشن را از DB تازه‌سازی می‌کنیم تا تغییرات اشتراک بلافاصله اعمال شود
    async session({ session, token }) {
      session.user.email = token.email;
      session.user.name = token.name;
      try {
        await connectDB();
        const dbUser = await User.findOne({ email: token.email }).lean();
        if (dbUser) {
          session.user.subscription = dbUser.subscription;
          session.user.subscriptionExpiresAt =
            dbUser.subscriptionExpiresAt || null;
          return session;
        }
      } catch (e) {
        // ignore and fallback to token
      }
      session.user.subscription = token.subscription;
      session.user.subscriptionExpiresAt = token.subscriptionExpiresAt || null;
      return session;
    },

    // JWT token رو هم با subscription پر می‌کنیم
    async jwt({ token, user, account, profile }) {
      // ورود با Google: در اولین بار کاربر را بسازیم/همگام کنیم
      if (account?.provider === "google" && token?.email) {
        await connectDB();
        let dbUser = await User.findOne({ email: token.email });
        if (!dbUser) {
          dbUser = await User.create({
            email: token.email,
            name: token.name || profile?.name || "کاربر",
            password: "oauth_google", // رمز placeholder برای سازگاری اسکیمای فعلی
          });
        }
        token.subscription = dbUser.subscription;
        token.email = dbUser.email;
        token.name = dbUser.name;
        token.subscriptionExpiresAt = dbUser.subscriptionExpiresAt || null;
        return token;
      }

      if (user) {
        token.subscription = user.subscription;
        token.email = user.email;
        token.name = user.name;
        token.subscriptionExpiresAt = user.subscriptionExpiresAt || null;
        return token;
      }

      // همگام‌سازی توکن با DB در درخواست‌های بعد از تغییر اشتراک
      if (token?.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: token.email }).lean();
          if (dbUser) {
            token.subscription = dbUser.subscription;
            token.subscriptionExpiresAt = dbUser.subscriptionExpiresAt || null;
          }
        } catch (e) {}
      }
      return token;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
