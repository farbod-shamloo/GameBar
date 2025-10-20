import { NextResponse } from "next/server";
import Tournament from "@/models/Tournament";
import User from "@/models/User";
import connectDB from "@/utils/connectDB";

export async function GET() {
  try {
    await connectDB();

    // آمار تورنومنت‌ها
    const totalTournaments = await Tournament.countDocuments();
    const upcomingTournaments = await Tournament.countDocuments({
      status: "UPCOMING",
    });

    // آمار کاربران فعال (کاربرانی که در ۳۰ روز گذشته لاگین کرده‌اند)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const activePlayers = await User.countDocuments({
      lastLogin: { $gte: thirtyDaysAgo },
    });

    // محاسبه مجموع جوایز پرداخت شده
    const tournaments = await Tournament.find({ status: "FINISHED" });
    const totalPrize = tournaments.reduce((total, tournament) => {
      return total + (tournament.prizePool || 0);
    }, 0);

    const stats = {
      totalTournaments,
      activePlayers,
      totalPrize,
      upcomingTournaments,
    };

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("Tournament stats error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری آمار" },
      { status: 500 }
    );
  }
}
