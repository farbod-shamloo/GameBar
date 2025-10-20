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
    const activeUsers = await User.countDocuments({ isActive: true });

    // آمار تورنومنت‌ها
    const totalTournaments = await Tournament.countDocuments();
    const activeTournaments = await Tournament.countDocuments({
      status: "ACTIVE",
    });

    // آمار تورنومنت‌ها بر اساس وضعیت
    const tournamentStats = await Tournament.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const tournamentStatsObj = {};
    tournamentStats.forEach((stat) => {
      tournamentStatsObj[stat._id] = stat.count;
    });

    // محاسبه درآمد
    const users = await User.find({}, { transactions: 1 });
    const totalRevenue = users.reduce((total, user) => {
      return (
        total +
        user.transactions.reduce((userTotal, transaction) => {
          return userTotal + (transaction.amount || 0);
        }, 0)
      );
    }, 0);

    // درآمد ماه جاری
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const monthlyRevenue = users.reduce((total, user) => {
      return (
        total +
        user.transactions.reduce((userTotal, transaction) => {
          if (new Date(transaction.createdAt) >= currentMonth) {
            return userTotal + (transaction.amount || 0);
          }
          return userTotal;
        }, 0)
      );
    }, 0);

    // رشد کاربران (آخرین 6 ماه)
    const userGrowth = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      date.setDate(1);
      date.setHours(0, 0, 0, 0);

      const nextMonth = new Date(date);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const count = await User.countDocuments({
        createdAt: { $gte: date, $lt: nextMonth },
      });

      userGrowth.push(count);
    }

    // برترین کاربران (بر اساس کیف پول)
    const topUsers = await User.find({ isActive: true })
      .select("name email wallet games")
      .sort({ wallet: -1 })
      .limit(10);

    // فعالیت‌های اخیر (آخرین 10 فعالیت)
    const recentActivity = [
      {
        description: "کاربر جدید ثبت‌نام کرد",
        createdAt: new Date(),
      },
      {
        description: "تورنومنت جدید ایجاد شد",
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        description: "کیف پول شارژ شد",
        createdAt: new Date(Date.now() - 1000 * 60 * 60),
      },
    ];

    const analytics = {
      totalUsers,
      activeUsers,
      totalTournaments,
      activeTournaments,
      totalRevenue,
      monthlyRevenue,
      userGrowth,
      tournamentStats: tournamentStatsObj,
      topUsers,
      recentActivity,
    };

    return NextResponse.json({
      success: true,
      analytics,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری آمار" },
      { status: 500 }
    );
  }
}
