import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Tournament from "@/models/Tournament";
import User from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    const { tournamentId } = await request.json();
    const t = await Tournament.findById(tournamentId);
    if (!t)
      return NextResponse.json({ error: "تورنومنت یافت نشد" }, { status: 404 });
    if (t.status !== "UPCOMING")
      return NextResponse.json({ error: "ثبت‌نام بسته است" }, { status: 400 });
    if (t.currentParticipants >= t.maxParticipants)
      return NextResponse.json({ error: "ظرفیت تکمیل است" }, { status: 400 });

    const already = t.participants.find(
      (p) => p.toString() === user._id.toString()
    );
    if (already) return NextResponse.json({ success: true });

    // entry fee
    if ((t.entryFee || 0) > 0) {
      if ((user.wallet || 0) < t.entryFee) {
        return NextResponse.json(
          { error: "موجودی کیف پول کافی نیست" },
          { status: 400 }
        );
      }
      user.wallet -= t.entryFee;
      user.transactions.push({
        type: "debit",
        amount: t.entryFee,
        description: `ثبت‌نام تورنومنت ${t.title}`,
      });
      await user.save();
    }

    t.participants.push(user._id);
    t.currentParticipants += 1;
    await t.save();

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Tournament register error:", e);
    return NextResponse.json({ error: "خطا در ثبت‌نام" }, { status: 500 });
  }
}
