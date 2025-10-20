import { NextResponse } from "next/server";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function GET() {
  try {
    await connectDB();

    // دریافت تورنومنت‌های عمومی (آینده و فعال)
    const tournaments = await Tournament.find({
      status: { $in: ["UPCOMING", "ACTIVE"] },
    })
      .populate("createdBy", "name")
      .sort({ startDate: 1 })
      .limit(12);

    return NextResponse.json({
      success: true,
      tournaments,
    });
  } catch (error) {
    console.error("Public tournaments error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری تورنومنت‌ها" },
      { status: 500 }
    );
  }
}
