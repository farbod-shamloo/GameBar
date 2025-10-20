import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function GET(request) {
  try {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "ALL";
    const limit = 10;

    // ساخت query برای فیلتر
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (status !== "ALL") {
      query.status = status;
    }

    // محاسبه skip
    const skip = (page - 1) * limit;

    // دریافت تورنومنت‌ها
    const tournaments = await Tournament.find(query)
      .populate("createdBy", "name email")
      .populate("participants", "name email")
      .populate("winner", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // تعداد کل تورنومنت‌ها
    const totalTournaments = await Tournament.countDocuments(query);
    const totalPages = Math.ceil(totalTournaments / limit);

    return NextResponse.json({
      success: true,
      tournaments,
      totalPages,
      currentPage: page,
      totalTournaments,
    });
  } catch (error) {
    console.error("Tournaments management error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری تورنومنت‌ها" },
      { status: 500 }
    );
  }
}
