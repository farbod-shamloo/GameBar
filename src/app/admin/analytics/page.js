"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";
import {
  FiUsers,
  FiTrophy,
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiBarChart3,
  FiPieChart,
  FiActivity,
} from "react-icons/fi";

export default function Analytics() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTournaments: 0,
    activeTournaments: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    userGrowth: [],
    tournamentStats: {},
    topUsers: [],
    recentActivity: [],
  });

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/signin");
      return;
    }

    checkAdminAccess();
  }, [session, status, router]);

  const checkAdminAccess = async () => {
    try {
      const res = await fetch("/api/admin/check-access");
      const data = await res.json();

      if (!data.isAdmin) {
        router.push("/dashboard");
        return;
      }

      loadAnalytics();
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.push("/dashboard");
    }
  };

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/analytics");
      const data = await res.json();

      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0b0e]">
        <div className="text-center">
          <CirclesWithBar
            height={100}
            color="#ff7b00"
            outerCircleColor="#ff7b00"
            innerCircleColor="#ff7b00"
            barColor="#ff7b00"
            ariaLabel="circles-with-bar-loading"
            wrapperStyle={{ margin: "auto" }}
            visible={true}
          />
          <p className="text-orange-400 mt-4 text-lg font-semibold">
            در حال بارگذاری آمار...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => router.back()}
              className="text-orange-400 hover:text-orange-300 transition-colors"
            >
              ← بازگشت
            </button>
            <h1 className="text-3xl md:text-4xl font-bold text-orange-400">
              آمار و گزارشات
            </h1>
          </div>
        </div>

        {/* آمار کلی */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">کل کاربران</p>
                <p className="text-2xl font-bold text-white">
                  {analytics.totalUsers}
                </p>
                <p className="text-green-400 text-sm">
                  +{analytics.activeUsers} فعال
                </p>
              </div>
              <FiUsers className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">تورنومنت‌ها</p>
                <p className="text-2xl font-bold text-white">
                  {analytics.totalTournaments}
                </p>
                <p className="text-yellow-400 text-sm">
                  {analytics.activeTournaments} فعال
                </p>
              </div>
             
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">درآمد کل</p>
                <p className="text-2xl font-bold text-white">
                  {analytics.totalRevenue.toLocaleString("fa-IR")} تومان
                </p>
                <p className="text-green-400 text-sm">
                  +{analytics.monthlyRevenue.toLocaleString("fa-IR")} این ماه
                </p>
              </div>
              <FiDollarSign className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">رشد کاربران</p>
                <p className="text-2xl font-bold text-white">
                  +
                  {analytics.userGrowth.length > 0
                    ? analytics.userGrowth[analytics.userGrowth.length - 1]
                    : 0}
                </p>
                <p className="text-blue-400 text-sm">این ماه</p>
              </div>
              <FiTrendingUp className="text-blue-500" size={32} />
            </div>
          </div>
        </div>

        {/* نمودارها و جداول */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* آمار تورنومنت‌ها */}
          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          
              آمار تورنومنت‌ها
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">آینده</span>
                <span className="text-blue-400 font-bold">
                  {analytics.tournamentStats.UPCOMING || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">فعال</span>
                <span className="text-green-400 font-bold">
                  {analytics.tournamentStats.ACTIVE || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">پایان یافته</span>
                <span className="text-gray-400 font-bold">
                  {analytics.tournamentStats.FINISHED || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">لغو شده</span>
                <span className="text-red-400 font-bold">
                  {analytics.tournamentStats.CANCELLED || 0}
                </span>
              </div>
            </div>
          </div>

          {/* برترین کاربران */}
          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <FiPieChart className="text-orange-400" />
              برترین کاربران
            </h3>
            <div className="space-y-3">
              {analytics.topUsers.slice(0, 5).map((user, index) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {user.name || "بدون نام"}
                      </p>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold">
                      {user.wallet?.toLocaleString("fa-IR") || 0} تومان
                    </p>
                    <p className="text-gray-400 text-sm">
                      {user.games?.length || 0} بازی
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* فعالیت‌های اخیر */}
        <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FiActivity className="text-orange-400" />
            فعالیت‌های اخیر
          </h3>
          <div className="space-y-3">
            {analytics.recentActivity.length > 0 ? (
              analytics.recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-[#1a1b1f] rounded-lg"
                >
                  <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-white">{activity.description}</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(activity.createdAt).toLocaleDateString("fa-IR")}{" "}
                      -
                      {new Date(activity.createdAt).toLocaleTimeString("fa-IR")}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">
                هیچ فعالیتی یافت نشد
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
