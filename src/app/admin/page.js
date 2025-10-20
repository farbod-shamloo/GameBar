"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";
import Link from "next/link";
import {
  FiUsers,
  FiTrophy,
  FiBarChart3,
  FiSettings,
  FiPlus,
  FiEye,
  FiEdit,
  FiTrash2,
  FiCalendar,
  FiDollarSign,
} from "react-icons/fi";

export default function AdminPanel() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeTournaments: 0,
    totalRevenue: 0,
    todayRegistrations: 0,
  });

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/signin");
      return;
    }

    // بررسی دسترسی ادمین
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

      // بارگذاری آمار
      loadStats();
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.push("/dashboard");
    }
  };

  const loadStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Error loading stats:", error);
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
            در حال بارگذاری پنل ادمین...
          </p>
        </div>
      </div>
    );
  }

  const adminMenuItems = [
    {
      title: "مدیریت کاربران",
      description: "مشاهده و مدیریت کاربران سیستم",
      icon: <FiUsers size={32} />,
      href: "/admin/users",
      color: "from-blue-500 to-blue-700",
    },
    {
      title: "مدیریت تورنومنت‌ها",
      description: "ایجاد و مدیریت تورنومنت‌های بازی دوز",
      // icon: <FiTrophy size={32} />,
      href: "/admin/tournaments",
      color: "from-yellow-500 to-orange-500",
    },
    {
      title: "آمار و گزارشات",
      description: "مشاهده آمار کلی و گزارشات سیستم",
      // icon: <FiBarChart3 size={32} />,
      href: "/admin/analytics",
      color: "from-green-500 to-green-700",
    },
    {
      title: "تنظیمات سیستم",
      description: "تنظیمات کلی و پیکربندی سیستم",
      icon: <FiSettings size={32} />,
      href: "/admin/settings",
      color: "from-purple-500 to-purple-700",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-orange-400 mb-2">
            🎮 پنل مدیریت تورنومنت دوز
          </h1>
          <p className="text-gray-400">
            خوش آمدید، {session?.user?.name || session?.user?.email}
          </p>
        </div>

        {/* آمار کلی */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">کل کاربران</p>
                <p className="text-2xl font-bold text-white">
                  {stats.totalUsers}
                </p>
              </div>
              <FiUsers className="text-blue-500" size={24} />
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">تورنومنت‌های فعال</p>
                <p className="text-2xl font-bold text-white">
                  {stats.activeTournaments}
                </p>
              </div>
              {/* <FiTrophy className="text-yellow-500" size={24} /> */}
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">درآمد کل</p>
                <p className="text-2xl font-bold text-white">
                  {stats.totalRevenue.toLocaleString("fa-IR")} تومان
                </p>
              </div>
              <FiDollarSign className="text-green-500" size={24} />
            </div>
          </div>

          <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">ثبت‌نام امروز</p>
                <p className="text-2xl font-bold text-white">
                  {stats.todayRegistrations}
                </p>
              </div>
              <FiCalendar className="text-purple-500" size={24} />
            </div>
          </div>
        </div>

        {/* منوی مدیریت */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminMenuItems.map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="group bg-[#131417] p-6 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_#ff7b00]/20"
            >
              <div className="text-center">
                <div
                  className={`inline-flex p-4 rounded-full bg-gradient-to-r ${item.color} mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* عملیات سریع */}
        <div className="mt-8 bg-[#131417] p-6 rounded-xl border border-[#2a2b2f]">
          <h2 className="text-xl font-bold text-white mb-4">عملیات سریع</h2>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/admin/tournaments/create"
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
            >
              <FiPlus size={20} />
              ایجاد تورنومنت جدید
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
            >
              <FiUsers size={20} />
              مشاهده کاربران
            </Link>
            <Link
              href="/admin/analytics"
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
            >
              {/* <FiBarChart3 size={20} /> */}
              گزارشات
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
