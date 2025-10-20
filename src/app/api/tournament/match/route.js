import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Tournament from "@/models/Tournament";
import User from "@/models/User";
import MatchQueue from "@/models/MatchQueue";
import Game from "@/models/Game";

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
    const isReg = t.participants.find(
      (p) => p.toString() === user._id.toString()
    );
    if (!isReg)
      return NextResponse.json(
        { error: "ابتدا ثبت‌نام کنید" },
        { status: 400 }
      );

    // upsert into queue
    await MatchQueue.updateOne(
      { tournament: t._id, user: user._id },
      {
        $setOnInsert: { tournament: t._id, user: user._id, status: "WAITING" },
      },
      { upsert: true }
    );

    // try to find another waiting user
    const rival = await MatchQueue.findOne({
      tournament: t._id,
      status: "WAITING",
      user: { $ne: user._id },
    }).sort({ joinedAt: 1 });
    if (rival) {
      // create game and mark both matched
      const game = await Game.create({
        createdBy: user._id,
        players: [
          { user: user._id, symbol: "X" },
          { user: rival.user, symbol: "O" },
        ],
        status: "IN_PROGRESS",
        tournament: t._id,
      });
      await MatchQueue.updateMany(
        { tournament: t._id, user: { $in: [user._id, rival.user] } },
        { $set: { status: "MATCHED", game: game._id } }
      );
      return NextResponse.json({
        success: true,
        matched: true,
        gameId: game._id,
      });
    }

    return NextResponse.json({ success: true, matched: false });
  } catch (e) {
    console.error("Tournament match error:", e);
    return NextResponse.json({ error: "خطا در ورود به صف" }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    const { searchParams } = new URL(request.url);
    const tournamentId = searchParams.get("tournamentId");
    const mq = await MatchQueue.findOne({
      tournament: tournamentId,
      user: user._id,
    });
    if (!mq) return NextResponse.json({ success: true, matched: false });
    if (mq.status === "MATCHED" && mq.game) {
      return NextResponse.json({
        success: true,
        matched: true,
        gameId: mq.game,
      });
    }
    return NextResponse.json({ success: true, matched: false });
  } catch (e) {
    console.error("Match status error:", e);
    return NextResponse.json({ error: "خطا در بررسی صف" }, { status: 500 });
  }
}
