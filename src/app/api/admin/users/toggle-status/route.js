import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import User from "@/models/User";
import connectDB from "@/utils/connectDB";

export async function POST(request) {
  try {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    const { userId, isActive } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: "شناسه کاربر الزامی است" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }

    // جلوگیری از غیرفعال کردن خود ادمین
    if (user.role === "ADMIN" && !isActive) {
      return NextResponse.json(
        { error: "نمی‌توانید خود را غیرفعال کنید" },
        { status: 400 }
      );
    }

    user.isActive = isActive;
    await user.save();

    return NextResponse.json({
      success: true,
      message: `کاربر ${isActive ? "فعال" : "غیرفعال"} شد`,
    });
  } catch (error) {
    console.error("Toggle user status error:", error);
    return NextResponse.json(
      { error: "خطا در تغییر وضعیت کاربر" },
      { status: 500 }
    );
  }
}
