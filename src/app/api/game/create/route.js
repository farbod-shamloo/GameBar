import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Game from "@/models/Game";
import User from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    const { tournamentId } = await request.json().catch(() => ({}));

    const game = await Game.create({
      createdBy: user._id,
      players: [{ user: user._id, symbol: "X" }],
      status: "WAITING",
      tournament: tournamentId || null,
    });

    return NextResponse.json({ success: true, id: game._id });
  } catch (e) {
    console.error("Create game error:", e);
    return NextResponse.json({ error: "خطا در ایجاد بازی" }, { status: 500 });
  }
}
