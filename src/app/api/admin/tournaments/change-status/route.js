import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function POST(request) {
  try {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    const { tournamentId, status } = await request.json();

    if (!tournamentId || !status) {
      return NextResponse.json(
        { error: "شناسه تورنومنت و وضعیت الزامی است" },
        { status: 400 }
      );
    }

    const validStatuses = ["UPCOMING", "ACTIVE", "FINISHED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "وضعیت نامعتبر است" }, { status: 400 });
    }

    await connectDB();

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return NextResponse.json({ error: "تورنومنت یافت نشد" }, { status: 404 });
    }

    // بررسی قوانین تغییر وضعیت
    if (tournament.status === "FINISHED" && status !== "CANCELLED") {
      return NextResponse.json(
        { error: "نمی‌توان وضعیت تورنومنت پایان یافته را تغییر داد" },
        { status: 400 }
      );
    }

    if (tournament.status === "CANCELLED" && status !== "UPCOMING") {
      return NextResponse.json(
        { error: "نمی‌توان وضعیت تورنومنت لغو شده را تغییر داد" },
        { status: 400 }
      );
    }

    tournament.status = status;
    await tournament.save();

    return NextResponse.json({
      success: true,
      message: `وضعیت تورنومنت به ${status} تغییر یافت`,
    });
  } catch (error) {
    console.error("Change tournament status error:", error);
    return NextResponse.json(
      { error: "خطا در تغییر وضعیت تورنومنت" },
      { status: 500 }
    );
  }
}
