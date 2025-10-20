import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import User from "@/models/User";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function GET() {
  try {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    await connectDB();

    // آمار کاربران
    const totalUsers = await User.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRegistrations = await User.countDocuments({
      createdAt: { $gte: today },
    });

    // آمار تورنومنت‌ها
    const activeTournaments = await Tournament.countDocuments({
      status: "ACTIVE",
    });

    // محاسبه درآمد کل از تراکنش‌ها
    const users = await User.find({}, { transactions: 1 });
    const totalRevenue = users.reduce((total, user) => {
      return (
        total +
        user.transactions.reduce((userTotal, transaction) => {
          return userTotal + (transaction.amount || 0);
        }, 0)
      );
    }, 0);

    return NextResponse.json({
      totalUsers,
      activeTournaments,
      totalRevenue,
      todayRegistrations,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری آمار" },
      { status: 500 }
    );
  }
}
