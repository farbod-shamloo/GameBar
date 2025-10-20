"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CirclesWithBar } from "react-loader-spinner";

export default function PlayTournamentPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/signin");
      return;
    }
    setLoading(false);
  }, [status, session]);

  const joinQueue = async () => {
    try {
      setJoining(true);
      const res = await fetch("/api/tournament/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tournamentId: id }),
      });
      const data = await res.json();
      if (data.matched) {
        router.replace(`/game/${data.gameId}`);
        return;
      }
      poll();
    } catch (e) {
      setError("خطا در ورود به صف");
    }
  };

  const poll = async () => {
    const timer = setInterval(async () => {
      const res = await fetch(`/api/tournament/match?tournamentId=${id}`);
      const data = await res.json();
      if (data.matched && data.gameId) {
        clearInterval(timer);
        router.replace(`/game/${data.gameId}`);
      }
    }, 1500);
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
            در حال آماده‌سازی...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-xl mx-auto text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-orange-400 mb-6">
          ورود به صف تورنومنت
        </h1>
        <p className="text-gray-300 mb-8">
          با ورود به صف، به‌صورت رندوم با یکی از شرکت‌کنندگان دیگر مچ می‌شوید.
        </p>
        <button
          onClick={joinQueue}
          disabled={joining}
          className="px-8 py-4 rounded-lg font-semibold bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800"
        >
          {joining ? "در حال انتظار برای مچ..." : "ورود به صف"}
        </button>
        {error && <p className="text-red-400 mt-4">{error}</p>}
      </div>
    </div>
  );
}
