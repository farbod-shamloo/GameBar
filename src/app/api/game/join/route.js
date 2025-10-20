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

    const { gameId } = await request.json();
    const game = await Game.findById(gameId).populate(
      "players.user",
      "_id email"
    );
    if (!game)
      return NextResponse.json({ error: "بازی یافت نشد" }, { status: 404 });

    if (game.status !== "WAITING") {
      return NextResponse.json(
        { error: "بازی قابل پیوستن نیست" },
        { status: 400 }
      );
    }

    const already = game.players.find(
      (p) => p.user._id.toString() === user._id.toString()
    );
    if (already) return NextResponse.json({ success: true, id: game._id });

    if (game.players.length >= 2) {
      return NextResponse.json({ error: "بازی کامل است" }, { status: 400 });
    }

    const symbol = game.players[0]?.symbol === "X" ? "O" : "X";
    game.players.push({ user: user._id, symbol });
    game.status = game.players.length === 2 ? "IN_PROGRESS" : game.status;
    await game.save();

    return NextResponse.json({ success: true, id: game._id });
  } catch (e) {
    console.error("Join game error:", e);
    return NextResponse.json(
      { error: "خطا در پیوستن به بازی" },
      { status: 500 }
    );
  }
}
