import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import User from "@/models/User";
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
    const role = searchParams.get("role") || "ALL";
    const limit = 10;

    // ساخت query برای فیلتر
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (role !== "ALL") {
      query.role = role;
    }

    // محاسبه skip
    const skip = (page - 1) * limit;

    // دریافت کاربران
    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // تعداد کل کاربران
    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    return NextResponse.json({
      success: true,
      users,
      totalPages,
      currentPage: page,
      totalUsers,
    });
  } catch (error) {
    console.error("Users management error:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری کاربران" },
      { status: 500 }
    );
  }
}
