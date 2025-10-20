"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
// import Slider from "@/module/Slider";
import ActiveTournaments from "./ActiveTournaments";
import { CirclesWithBar } from "react-loader-spinner";
import {
  FiTrophy,
  FiUsers,
  FiDollarSign,
  FiClock,
  FiPlay,
  FiStar,
  FiTrendingUp,
  FiAward,
  FiZap,
  FiTarget,
  FiShield,
  FiGift,
} from "react-icons/fi";

function HomePage() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTournaments: 0,
    activePlayers: 0,
    totalPrize: 0,
    upcomingTournaments: 0,
  });

  useEffect(() => {
    // شبیه‌سازی لودینگ اولیه
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    // بارگذاری آمار
    loadStats();

    return () => clearTimeout(timer);
  }, []);

  const loadStats = async () => {
    try {
      const res = await fetch("/api/tournaments/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  if (isLoading) {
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
            در حال بارگذاری...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e]">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ff7b00%22 fill-opacity=%220.03%22%3E%3Ccircle cx=%2230%22 cy=%2230%22 r=%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>

        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-orange-500/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-purple-500/10 rounded-full blur-xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-40 left-1/4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl animate-pulse delay-2000"></div>
        
        {/* Main Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 text-center">
          <div className="mb-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 mb-6">
              {/* <FiTrophy className="text-orange-400" size={16} /> */}
              <span className="text-orange-400 text-sm font-medium">تورنومنت‌های حرفه‌ای بازی دوز</span>
            </div>
            
            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text text-transparent">
                برنده
              </span>
              <br />
              <span className="text-white">شوید و</span>
              <br />
              <span className="bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent">
                جایزه بگیرید
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              در بزرگترین پلتفرم تورنومنت بازی دوز شرکت کنید، 
              با بازیکنان حرفه‌ای رقابت کنید و جوایز نقدی واقعی برنده شوید
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {session ? (
                <Link
                  href="/dashboard"
                  className="group bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_#ff7b00]/50 flex items-center justify-center gap-3"
                >
                  <FiPlay size={24} />
                  <span>ورود به داشبورد</span>
                  <div className="w-2 h-2 bg-white rounded-full group-hover:animate-ping"></div>
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="group bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_#ff7b00]/50 flex items-center justify-center gap-3"
                  >
                    <FiUsers size={24} />
                    <span>شروع رایگان</span>
                    <div className="w-2 h-2 bg-white rounded-full group-hover:animate-ping"></div>
                  </Link>
                  <Link
                    href="/signin"
                    className="group bg-transparent border-2 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3"
                  >
                    <FiPlay size={24} />
                    <span>ورود</span>
                  </Link>
                </>
              )}
            </div>
            
            {/* Stats Preview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  {stats.totalTournaments}+
                </div>
                <div className="text-gray-400 text-sm">تورنومنت</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  {stats.activePlayers}+
                </div>
                <div className="text-gray-400 text-sm">بازیکن</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  {Math.floor(stats.totalPrize / 1000000)}+
                </div>
                <div className="text-gray-400 text-sm">میلیون تومان</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  {stats.upcomingTournaments}
                </div>
                <div className="text-gray-400 text-sm">آینده</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-orange-400 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-orange-400 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* آمار کلی */}
      <section className="py-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-gradient-to-r from-orange-500/10 to-orange-700/10 p-6 rounded-xl border border-orange-500/20 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                {/* <FiTrophy className="text-white" size={32} /> */}
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {stats.totalTournaments}
              </h3>
              <p className="text-gray-400">تورنومنت‌های برگزار شده</p>
            </div>

            <div className="bg-gradient-to-r from-blue-500/10 to-blue-700/10 p-6 rounded-xl border border-blue-500/20 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <FiUsers className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {stats.activePlayers}
              </h3>
              <p className="text-gray-400">بازیکن فعال</p>
            </div>

            <div className="bg-gradient-to-r from-green-500/10 to-green-700/10 p-6 rounded-xl border border-green-500/20 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <FiDollarSign className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {stats.totalPrize.toLocaleString("fa-IR")}
              </h3>
              <p className="text-gray-400">تومان جایزه پرداخت شده</p>
            </div>

            <div className="bg-gradient-to-r from-purple-500/10 to-purple-700/10 p-6 rounded-xl border border-purple-500/20 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <FiClock className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {stats.upcomingTournaments}
              </h3>
              <p className="text-gray-400">تورنومنت‌های آینده</p>
            </div>
          </div>
        </div>
      </section>

      {/* تورنومنت‌های فعال */}
      <section className="py-16 px-4 md:px-8 bg-[#0a0a0c]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              🏆 تورنومنت‌های فعال
            </h2>
            <p className="text-gray-400 text-lg">
              در تورنومنت‌های ما شرکت کنید و برنده جایزه شوید
            </p>
          </div>
          <ActiveTournaments />
        </div>
      </section>

      {/* ویژگی‌های سایت */}
      <section className="py-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              چرا ما را انتخاب کنید؟
            </h2>
            <p className="text-gray-400 text-lg">
              بهترین تجربه بازی تورنومنت را با ما تجربه کنید
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiZap className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                بازی سریع و آسان
              </h3>
              <p className="text-gray-400">
                با رابط کاربری ساده و سریع، در کمتر از یک دقیقه در تورنومنت شرکت
                کنید
              </p>
            </div>

            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiDollarSign className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                جوایز نقدی واقعی
              </h3>
              <p className="text-gray-400">
                جوایز نقدی واقعی و قابل برداشت به حساب بانکی شما
              </p>
            </div>

            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiShield className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                امن و قابل اعتماد
              </h3>
              <p className="text-gray-400">
                سیستم امن و قابل اعتماد با پشتیبانی ۲۴ ساعته
              </p>
            </div>

            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiTarget className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                تورنومنت‌های متنوع
              </h3>
              <p className="text-gray-400">
                تورنومنت‌های مختلف با سطوح مختلف و جوایز متنوع
              </p>
            </div>

            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-yellow-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiAward className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                رتبه‌بندی و امتیاز
              </h3>
              <p className="text-gray-400">
                سیستم رتبه‌بندی و امتیازدهی برای بازیکنان حرفه‌ای
              </p>
            </div>

            <div className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f] hover:border-orange-500/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FiGift className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">جوایز ویژه</h3>
              <p className="text-gray-400">
                جوایز ویژه و هدایای منحصر به فرد برای برندگان
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 md:px-8 bg-gradient-to-r from-orange-500/10 to-orange-700/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            آماده شروع هستید؟
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            همین حالا در تورنومنت‌های ما شرکت کنید و شانس برنده شدن را از دست
            ندهید
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {session ? (
              <Link
                href="/dashboard"
                className="bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
              >
                <FiPlay size={20} />
                ورود به داشبورد
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                >
                  <FiUsers size={20} />
                  ثبت‌نام رایگان
                </Link>
                <Link
                  href="/signin"
                  className="bg-transparent border-2 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <FiPlay size={20} />
                  ورود
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* آخرین اخبار و رویدادها */}
      <section className="py-16 px-4 md:px-8 bg-[#0a0a0c]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              📰 آخرین اخبار و رویدادها
            </h2>
            <p className="text-gray-400 text-lg">
              از آخرین اخبار و رویدادهای تورنومنت‌ها مطلع شوید
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="h-48 bg-gradient-to-r from-orange-500/20 to-orange-700/20 flex items-center justify-center">
                {/* <FiTrophy className="text-orange-400 group-hover:scale-110 transition-transform duration-300" size={48} /> */}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                  تورنومنت بزرگ پاییزی
                </h3>
                <p className="text-gray-400 mb-4">
                  تورنومنت بزرگ پاییزی با جوایز ۱۰ میلیون تومانی شروع شد
                </p>
                <div className="flex items-center gap-2 text-orange-400 text-sm">
                  <FiClock size={16} />
                  <span>۲ ساعت پیش</span>
                </div>
              </div>
            </div>

            <div className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="h-48 bg-gradient-to-r from-blue-500/20 to-blue-700/20 flex items-center justify-center">
                <FiStar className="text-blue-400" size={48} />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                  سیستم امتیازدهی جدید
                </h3>
                <p className="text-gray-400 mb-4">
                  سیستم امتیازدهی جدید برای بازیکنان حرفه‌ای راه‌اندازی شد
                </p>
                <div className="flex items-center gap-2 text-orange-400 text-sm">
                  <FiClock size={16} />
                  <span>۱ روز پیش</span>
                </div>
              </div>
            </div>

            <div className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="h-48 bg-gradient-to-r from-green-500/20 to-green-700/20 flex items-center justify-center">
                <FiGift className="text-green-400" size={48} />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                  جوایز ویژه هفته
                </h3>
                <p className="text-gray-400 mb-4">
                  جوایز ویژه این هفته شامل کارت هدیه و جوایز نقدی است
                </p>
                <div className="flex items-center gap-2 text-orange-400 text-sm">
                  <FiClock size={16} />
                  <span>۳ روز پیش</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
