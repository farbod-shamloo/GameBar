"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CirclesWithBar } from "react-loader-spinner";

function Cell({ value, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-24 h-24 md:w-28 md:h-28 text-4xl md:text-5xl font-black rounded-xl flex items-center justify-center border border-[#2a2b2f] bg-[#141519] hover:bg-[#1b1c22] transition-colors ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      {value}
    </button>
  );
}

export default function GamePage() {
  const params = useParams();
  const gameId = params?.id;
  const router = useRouter();
  const { data: session, status } = useSession();

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const mySymbol = useMemo(() => {
    if (!game || !session?.user?.email) return "";
    const me = game.players.find((p) => p.user?.email === session.user.email);
    return me?.symbol || "";
  }, [game, session]);

  const isMyTurn =
    game && game.currentTurn === mySymbol && game.status === "IN_PROGRESS";

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/signin");
      return;
    }
    refresh();
    const i = setInterval(refresh, 1500);
    return () => clearInterval(i);
  }, [status, session, gameId]);

  const refresh = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/game/state?id=${gameId}`);
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "خطا در دریافت بازی");
      } else {
        setGame(data.game);
      }
    } catch (e) {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    try {
      setJoining(true);
      const res = await fetch("/api/game/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      const data = await res.json();
      if (!data.success) setError(data.error || "خطا در پیوستن");
      await refresh();
    } finally {
      setJoining(false);
    }
  };

  const play = async (index) => {
    if (!isMyTurn) return;
    if (game?.board?.[index]) return;
    const res = await fetch("/api/game/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, index }),
    });
    const data = await res.json();
    if (!data.success) {
      setError(data.error || "خطا در حرکت");
    } else {
      setGame(data.game);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0b0e]">
        <div className="text-center">
          <CirclesWithBar
            height={100}
            color="#ff7b00"
            outerCircleColor="#ff7b00"
            innerCircleColor="#ff7b00"
            barColor="#ff7b00"
            visible
          />
          <p className="text-orange-400 mt-4 text-lg font-semibold">
            در حال بارگذاری بازی...
          </p>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        {error || "بازی یافت نشد"}
      </div>
    );
  }

  const otherPlayer = game.players.find((p) => p.symbol !== mySymbol);

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-orange-400">
            بازی دوز
          </h1>
          <div className="text-sm text-gray-400">
            وضعیت:{" "}
            {game.status === "WAITING"
              ? "در انتظار"
              : game.status === "IN_PROGRESS"
              ? "در حال بازی"
              : game.winner === "DRAW"
              ? "مساوی"
              : `برنده: ${game.winner}`}
          </div>
        </div>

        {/* Players */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div
            className={`p-4 rounded-xl border ${
              mySymbol === "X" ? "border-orange-500/50" : "border-[#2a2b2f]"
            } bg-[#131417]`}
          >
            <div className="text-gray-400 text-sm mb-1">بازیکن X</div>
            <div className="text-white font-semibold">
              {game.players.find((p) => p.symbol === "X")?.user?.email || "--"}
            </div>
          </div>
          <div
            className={`p-4 rounded-xl border ${
              mySymbol === "O" ? "border-orange-500/50" : "border-[#2a2b2f]"
            } bg-[#131417]`}
          >
            <div className="text-gray-400 text-sm mb-1">بازیکن O</div>
            <div className="text-white font-semibold">
              {game.players.find((p) => p.symbol === "O")?.user?.email || "--"}
            </div>
          </div>
        </div>

        {/* Join section */}
        {game.status === "WAITING" && (
          <div className="mb-6">
            <button
              onClick={handleJoin}
              disabled={joining}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 rounded-lg font-semibold"
            >
              {joining ? "در حال پیوستن..." : "پیوستن به بازی"}
            </button>
          </div>
        )}

        {/* Board */}
        <div className="grid grid-cols-3 gap-3 justify-center w-fit mx-auto">
          {game.board.map((cell, i) => (
            <Cell
              key={i}
              value={cell}
              onClick={() => play(i)}
              disabled={!isMyTurn || !!cell || game.status !== "IN_PROGRESS"}
            />
          ))}
        </div>

        {/* Turn */}
        <div className="text-center mt-6 text-gray-300">
          {game.status === "IN_PROGRESS"
            ? isMyTurn
              ? "نوبت شماست"
              : "منتظر حریف..."
            : game.status === "WAITING"
            ? "در انتظار بازیکن دوم"
            : game.winner === "DRAW"
            ? "بازی مساوی شد"
            : `برنده ${game.winner}`}
        </div>
      </div>
    </div>
  );
}
