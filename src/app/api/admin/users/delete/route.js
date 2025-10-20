import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import User from "@/models/User";
import connectDB from "@/utils/connectDB";

export async function DELETE(request) {
  try {
    const { isAdmin, error, user: adminUser } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    const { userId } = await request.json();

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

    // جلوگیری از حذف خود ادمین
    if (user._id.toString() === adminUser._id.toString()) {
      return NextResponse.json(
        { error: "نمی‌توانید خود را حذف کنید" },
        { status: 400 }
      );
    }

    // جلوگیری از حذف ادمین‌های دیگر
    if (user.role === "ADMIN") {
      return NextResponse.json(
        { error: "نمی‌توانید ادمین‌های دیگر را حذف کنید" },
        { status: 400 }
      );
    }

    await User.findByIdAndDelete(userId);

    return NextResponse.json({
      success: true,
      message: "کاربر با موفقیت حذف شد",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "خطا در حذف کاربر" }, { status: 500 });
  }
}
