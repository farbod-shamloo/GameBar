"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiTrophy,
  FiUsers,
  FiDollarSign,
  FiClock,
  FiPlay,
  FiCalendar,
  FiAward,
} from "react-icons/fi";
import { CirclesWithBar } from "react-loader-spinner";

export default function ActiveTournaments() {
  const { data: session } = useSession();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/tournaments/public");
      const data = await res.json();

      if (data.success) {
        setTournaments(data.tournaments);
      }
    } catch (error) {
      console.error("Error loading tournaments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      UPCOMING: "آینده",
      ACTIVE: "فعال",
      FINISHED: "پایان یافته",
      CANCELLED: "لغو شده",
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      UPCOMING: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      ACTIVE: "bg-green-500/20 text-green-400 border-green-500/30",
      FINISHED: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      CANCELLED: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    return (
      colorMap[status] || "bg-gray-500/20 text-gray-400 border-gray-500/30"
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <CirclesWithBar
          height={60}
          color="#ff7b00"
          outerCircleColor="#ff7b00"
          innerCircleColor="#ff7b00"
          barColor="#ff7b00"
          ariaLabel="circles-with-bar-loading"
          visible={true}
        />
      </div>
    );
  }

  if (tournaments.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-gray-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
          {/* <FiTrophy className="text-gray-500" size={48} /> */}
        </div>
        <h3 className="text-xl font-semibold text-gray-400 mb-2">
          هیچ تورنومنت فعالی وجود ندارد
        </h3>
        <p className="text-gray-500">
          به زودی تورنومنت‌های جدید اضافه خواهد شد
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tournaments.map((tournament) => (
        <div
          key={tournament._id}
          className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden hover:border-orange-500/50 transition-all duration-300 group"
        >
          {/* Header */}
          <div className="p-6 border-b border-[#2a2b2f]">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                  {tournament.title}
                </h3>
                <p className="text-gray-400 text-sm line-clamp-2">
                  {tournament.description}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                  tournament.status
                )}`}
              >
                {getStatusText(tournament.status)}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="space-y-4">
              {/* شرکت‌کنندگان */}
              <div className="flex items-center gap-3">
                <FiUsers className="text-blue-400" size={20} />
                <div>
                  <p className="text-gray-400 text-sm">شرکت‌کنندگان</p>
                  <p className="text-white font-semibold">
                    {tournament.currentParticipants}/
                    {tournament.maxParticipants}
                  </p>
                </div>
              </div>

              {/* جایزه */}
              <div className="flex items-center gap-3">
                <FiDollarSign className="text-green-400" size={20} />
                <div>
                  <p className="text-gray-400 text-sm">جایزه کل</p>
                  <p className="text-green-400 font-semibold">
                    {tournament.prizePool.toLocaleString("fa-IR")} تومان
                  </p>
                </div>
              </div>

              {/* هزینه ورود */}
              {tournament.entryFee > 0 && (
                <div className="flex items-center gap-3">
                  <FiAward className="text-yellow-400" size={20} />
                  <div>
                    <p className="text-gray-400 text-sm">هزینه ورود</p>
                    <p className="text-yellow-400 font-semibold">
                      {tournament.entryFee.toLocaleString("fa-IR")} تومان
                    </p>
                  </div>
                </div>
              )}

              {/* تاریخ شروع */}
              <div className="flex items-center gap-3">
                <FiCalendar className="text-purple-400" size={20} />
                <div>
                  <p className="text-gray-400 text-sm">تاریخ شروع</p>
                  <p className="text-purple-400 font-semibold">
                    {new Date(tournament.startDate).toLocaleDateString("fa-IR")}
                  </p>
                </div>
              </div>
            </div>

            {/* دکمه عملیات */}
            <div className="mt-6">
              {!session ? (
                <Link
                  href="/signin"
                  className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <FiPlay size={18} />
                  برای شرکت وارد شوید
                </Link>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  {tournament.status === "UPCOMING" && (
                    <button
                      onClick={async () => {
                        try {
                          setFeedback("");
                          setRegisteringId(tournament._id);
                          const res = await fetch("/api/tournament/register", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              tournamentId: tournament._id,
                            }),
                          });
                          const data = await res.json();
                          if (!data.success) {
                            setFeedback(data.error || "خطا در ثبت‌نام");
                          } else {
                            setFeedback("ثبت‌نام با موفقیت انجام شد");
                          }
                        } catch (e) {
                          setFeedback("خطا در ثبت‌نام");
                        } finally {
                          setRegisteringId("");
                        }
                      }}
                      disabled={registeringId === tournament._id}
                      className={`flex-1 bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                        registeringId === tournament._id
                          ? "opacity-60 cursor-not-allowed"
                          : "hover:scale-105"
                      }`}
                    >
                      {registeringId === tournament._id
                        ? "در حال ثبت‌نام..."
                        : "ثبت‌نام"}
                    </button>
                  )}

                  <Link
                    href={`/tournament/${tournament._id}/play`}
                    className={`flex-1 bg-transparent border-2 ${
                      tournament.status === "ACTIVE"
                        ? "border-green-500 text-green-400 hover:bg-green-600 hover:text-white"
                        : "bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white hover:text-white"
                    } py-3 px-4 rounded-lg font-semibold transition-all duration-300 text-center`}
                  >
                    {tournament.status === "ACTIVE"
                      ? "ورود به صف"
                      : "مشاهده جزئیات"}
                  </Link>
                </div>
              )}
              {feedback && (
                <p className="text-center text-sm mt-3 text-orange-300">
                  {feedback}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
