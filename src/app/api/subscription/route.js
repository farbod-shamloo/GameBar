import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import User from "@/models/User";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const { plan } = await req.json();
    await connectDB();

    // ← اضافه کردن { new: true } برای برگرداندن نسخه آپدیت شده
    // محاسبه تاریخ انقضا بر اساس پلن
    const now = new Date();
    const expires = new Date(now);
    if (plan === "برنزی") expires.setMonth(expires.getMonth() + 1);
    else if (plan === "نقره‌ای") expires.setMonth(expires.getMonth() + 3);
    else if (plan === "طلایی") expires.setMonth(expires.getMonth() + 12);

    const user = await User.findOneAndUpdate(
      { email: session.user.email },
      { subscription: plan, subscriptionExpiresAt: expires },
      { new: true }
    );

    // ← subscription کاربر رو برمی‌گردونیم
    return new Response(
      JSON.stringify({
        success: true,
        subscription: user.subscription,
        subscriptionExpiresAt: user.subscriptionExpiresAt,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error("Subscription update error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
    });
  }
}
