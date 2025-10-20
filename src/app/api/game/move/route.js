import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Game from "@/models/Game";
import User from "@/models/User";

function checkWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every((c) => c)) return "DRAW";
  return "";
}

export async function POST(request) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    const { gameId, index } = await request.json();
    const game = await Game.findById(gameId).populate(
      "players.user",
      "_id email"
    );
    if (!game)
      return NextResponse.json({ error: "بازی یافت نشد" }, { status: 404 });
    if (game.status !== "IN_PROGRESS")
      return NextResponse.json({ error: "بازی فعال نیست" }, { status: 400 });
    if (index < 0 || index > 8)
      return NextResponse.json({ error: "حرکت نامعتبر" }, { status: 400 });

    const player = game.players.find(
      (p) => p.user._id.toString() === user._id.toString()
    );
    if (!player)
      return NextResponse.json(
        { error: "بازیکن در این بازی نیست" },
        { status: 403 }
      );
    if (player.symbol !== game.currentTurn)
      return NextResponse.json({ error: "نوبت شما نیست" }, { status: 400 });
    if (game.board[index])
      return NextResponse.json({ error: "خانه پر است" }, { status: 400 });

    // apply move
    game.board[index] = player.symbol;
    const w = checkWinner(game.board);
    if (w) {
      game.status = "FINISHED";
      game.winner = w;
    } else {
      game.currentTurn = game.currentTurn === "X" ? "O" : "X";
    }
    await game.save();

    return NextResponse.json({ success: true, game });
  } catch (e) {
    console.error("Move error:", e);
    return NextResponse.json({ error: "خطا در ثبت حرکت" }, { status: 500 });
  }
}
