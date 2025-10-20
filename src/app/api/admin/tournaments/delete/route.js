import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import Tournament from "@/models/Tournament";
import connectDB from "@/utils/connectDB";

export async function DELETE(request) {
  try {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ error }, { status: 403 });
    }

    const { tournamentId } = await request.json();

    if (!tournamentId) {
      return NextResponse.json(
        { error: "شناسه تورنومنت الزامی است" },
        { status: 400 }
      );
    }

    await connectDB();

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return NextResponse.json({ error: "تورنومنت یافت نشد" }, { status: 404 });
    }

    // بررسی اینکه آیا تورنومنت در حال اجرا است یا نه
    if (tournament.status === "ACTIVE") {
      return NextResponse.json(
        { error: "نمی‌توان تورنومنت فعال را حذف کرد. ابتدا آن را متوقف کنید" },
        { status: 400 }
      );
    }

    await Tournament.findByIdAndDelete(tournamentId);

    return NextResponse.json({
      success: true,
      message: "تورنومنت با موفقیت حذف شد",
    });
  } catch (error) {
    console.error("Delete tournament error:", error);
    return NextResponse.json({ error: "خطا در حذف تورنومنت" }, { status: 500 });
  }
}
