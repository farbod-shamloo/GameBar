import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function POST(request) {
  try {
    const { isAdmin, error, user } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    const {
      title,
      description,
      startDate,
      endDate,
      maxParticipants,
      entryFee,
      prizePool,
    } = await request.json();

    // اعتبارسنجی فیلدهای الزامی
    if (!title || !description || !startDate || !endDate) {
      return NextResponse.json(
        { error: "تمام فیلدهای الزامی را پر کنید" },
        { status: 400 }
      );
    }

    // اعتبارسنجی تاریخ‌ها
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (start <= now) {
      return NextResponse.json(
        { error: "تاریخ شروع باید در آینده باشد" },
        { status: 400 }
      );
    }

    if (start >= end) {
      return NextResponse.json(
        { error: "تاریخ شروع باید قبل از تاریخ پایان باشد" },
        { status: 400 }
      );
    }

    // اعتبارسنجی تعداد شرکت‌کنندگان
    if (maxParticipants < 2 || maxParticipants > 128) {
      return NextResponse.json(
        { error: "تعداد شرکت‌کنندگان باید بین 2 تا 128 باشد" },
        { status: 400 }
      );
    }

    // اعتبارسنجی مبالغ
    if (entryFee < 0 || prizePool < 0) {
      return NextResponse.json(
        { error: "مبالغ نمی‌توانند منفی باشند" },
        { status: 400 }
      );
    }

    await connectDB();

    // ایجاد تورنومنت جدید
    const tournament = new Tournament({
      title,
      description,
      startDate: start,
      endDate: end,
      maxParticipants,
      entryFee,
      prizePool,
      createdBy: user._id,
      status: "UPCOMING",
    });

    await tournament.save();

    return NextResponse.json({
      success: true,
      message: "تورنومنت با موفقیت ایجاد شد",
      tournament: {
        id: tournament._id,
        title: tournament.title,
        status: tournament.status,
      },
    });
  } catch (error) {
    console.error("Create tournament error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد تورنومنت" },
      { status: 500 }
    );
  }
}
