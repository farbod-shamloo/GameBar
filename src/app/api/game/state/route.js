import { NextResponse } from "next/server";
import connectDB from "@/utils/connectDB";
import Game from "@/models/Game";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get("id");
    const game = await Game.findById(gameId).populate(
      "players.user",
      "name email"
    );
    if (!game)
      return NextResponse.json({ error: "بازی یافت نشد" }, { status: 404 });
    return NextResponse.json({ success: true, game });
  } catch (e) {
    console.error("Get game state error:", e);
    return NextResponse.json({ error: "خطا در دریافت وضعیت" }, { status: 500 });
  }
}
