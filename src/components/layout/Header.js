"use client";

import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";
import { AiFillHome } from "react-icons/ai";
import { GiSpades } from "react-icons/gi";
import { IoDiamond } from "react-icons/io5";
import { FiMenu, FiX } from "react-icons/fi";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Wallet from "@/template/Wallet";
import { useSubscription } from "src/context/SubscriptionContext";
import { CirclesWithBar } from "react-loader-spinner";

export function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileSheet, setMobileSheet] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { subscription } = useSubscription();
  const avatarBtnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    return () => {
      document.body.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    setMobileSheet(null);
  }, [pathname]);

  useEffect(() => {
    if (session?.user?.email) {
      checkAdminStatus();
    }
  }, [session]);

  // بستن منوی آواتار با کلیک بیرون و کلید Esc
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      const target = e.target;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        avatarBtnRef.current &&
        !avatarBtnRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const checkAdminStatus = async () => {
    try {
      const res = await fetch("/api/admin/check-access");
      const data = await res.json();
      setIsAdmin(data.isAdmin || false);
    } catch (error) {
      console.error("Error checking admin status:", error);
    }
  };

  const menuItems = [
    { name: "خانه", href: "/", icon: <AiFillHome /> },
    { name: "کازینو", href: "/games", icon: <GiSpades /> },
  ];

  const avatarUrl = session?.user?.email
    ? `https://api.dicebear.com/9.x/adventurer/svg?seed=${session.user.email}`
    : null;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      {/* Sidebar دسکتاپ */}
      <aside className="fixed right-0 top-0 h-full w-64 bg-[#0a0a0d]/90 backdrop-blur-xl border-l border-[#2a2b2f] z-20 hidden lg:flex flex-col justify-between p-5 shadow-[0_0_20px_#ff7b00]/20">
        <div>
          <h2 className="text-lg font-extrabold text-white tracking-widest uppercase neon-text">
            GameZone
          </h2>
          <ul className="mt-6 text-gray-300 space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li
                  key={item.href}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-orange-500/30 to-orange-700/20 border border-orange-500/50 text-orange-300 shadow-[0_0_10px_#ff7b00]/40"
                      : "hover:bg-[#1d1e21]/70 hover:text-white"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <Link href={item.href} className="font-semibold">
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Header بالا */}
      <header className="fixed top-0 left-0 w-full lg:w-[calc(100%-256px)] h-14 bg-[#0b0b0e]/80 backdrop-blur-lg border-b border-[#2a2b2f] z-30 flex items-center justify-between px-3 sm:px-5 text-white shadow-[0_0_10px_#00000080]">
        <div className="font-bold text-xl text-orange-400 tracking-widest">
          ⚡ GZ
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Wallet />

          {/* دکمه خرید اشتراک برای همه کاربران */}
          {subscription ? (
            <div className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-[#0f172a] text-white font-medium rounded-md border border-emerald-600 text-sm">
              <IoDiamond className="text-emerald-400" />
              <span>
                اشتراک فعال: <b>{subscription}</b>
              </span>
            </div>
          ) : (
            <Link
              href="/subscription"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-700 text-black font-bold rounded-md border border-orange-500 text-sm hover:from-orange-600 hover:to-orange-800 transition-all duration-300 shadow-[0_0_10px_#ff7b00]/30 relative z-10 cursor-pointer"
            >
              <IoDiamond className="text-black" />
              خرید اشتراک
            </Link>
          )}

          {session ? (
            <div className="relative">
              <button
                ref={avatarBtnRef}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="rounded-full"
              >
                <img
                  src={avatarUrl}
                  alt="User Avatar"
                  className="w-10 h-10 rounded-full border-2 border-orange-500 cursor-pointer hover:scale-110 transition-transform duration-300 shadow-[0_0_10px_#ff7b00]/50"
                />
              </button>
              {menuOpen && (
                <div
                  ref={menuRef}
                  role="menu"
                  className="absolute left-0 mt-3 bg-[#131417]/90 backdrop-blur-lg border border-[#2a2b2f] rounded-xl shadow-[0_0_15px_#00000070] w-48 overflow-hidden animate-fadeIn z-50"
                >
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-orange-500/20 transition"
                  >
                    داشبورد
                  </Link>
                  {isAdmin && (
                    <>
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-orange-300 hover:bg-orange-500/20 transition font-medium"
                      >
                        پنل ادمین
                      </Link>
                      <Link
                        href="/admin/settings"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-orange-300 hover:bg-orange-500/20 transition font-medium"
                      >
                        تنظیمات ادمین
                      </Link>
                    </>
                  )}
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-orange-500/20 transition"
                  >
                    پروفایل
                  </Link>
                  <button
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className={`w-full text-right px-4 py-2 text-sm transition ${
                      isSigningOut
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-red-400 hover:bg-red-500/20"
                    }`}
                  >
                    {isSigningOut ? (
                      <div className="flex items-center justify-center gap-2">
                        <CirclesWithBar
                          height={16}
                          color="#9ca3af"
                          outerCircleColor="#9ca3af"
                          innerCircleColor="#9ca3af"
                          barColor="#9ca3af"
                          ariaLabel="circles-with-bar-loading"
                          visible={true}
                        />
                        در حال خروج...
                      </div>
                    ) : (
                      "خروج"
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className="hover:text-orange-400 transition-colors duration-300"
              >
                ورود
              </Link>
              <Link
                href="/signup"
                className="bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-black font-bold rounded-md px-4 py-1.5 shadow-[0_0_15px_#ff7b00]/40 transition-transform hover:scale-105"
              >
                ثبت‌نام
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Bottom Bar موبایل */}
      <div className="fixed bottom-0 left-0 w-full bg-[#0b0b0e]/90 backdrop-blur-lg border-t border-[#2a2b2f] z-40 lg:hidden flex justify-around items-center h-14 text-white shadow-[0_-2px_10px_#00000070]">
        {/* فقط وقتی کاربر لاگین نکرده، دکمه ورود نمایش داده بشه */}
        {!session && (
          <button
            onClick={() => setMobileSheet("login")}
            className="flex flex-col items-center text-sm active:scale-95 transition text-gray-200 hover:text-orange-400"
            aria-label="باز کردن ورود"
          >
            ورود
          </button>
        )}
        <button
          onClick={() => setMobileSheet("casino")}
          className="flex flex-col items-center text-sm active:scale-95 transition text-gray-200 hover:text-orange-400"
          aria-label="بخش کازینو"
        >
          کازینو
        </button>
        <button
          onClick={() => setMobileSheet("menu")}
          className="flex flex-col items-center text-sm active:scale-95 transition text-gray-200 hover:text-orange-400"
          aria-label="باز کردن منو"
        >
          <FiMenu size={20} />
          منو
        </button>
      </div>

      {/* Bottom Sheet موبایل */}
      <div
        className={`fixed bottom-0 left-0 w-full bg-[#0a0a0d]/95 backdrop-blur-xl z-40 transition-transform duration-500 ${
          mobileSheet ? "translate-y-0" : "translate-y-full"
        } lg:hidden rounded-t-3xl border-t border-[#2a2b2f] shadow-[0_-5px_30px_#00000090]`}
        style={{ maxHeight: "75vh" }}
      >
        <div className="p-4 flex justify-between items-center border-b border-[#2a2b2f]">
          <h3 className="text-white font-bold text-lg">
            {mobileSheet === "menu"
              ? "منو"
              : mobileSheet === "login"
              ? "ورود"
              : "کازینو"}
          </h3>
          <button onClick={() => setMobileSheet(null)}>
            <FiX
              size={24}
              className="text-gray-400 hover:text-white transition"
            />
          </button>
        </div>
        <div className="p-5 flex flex-col gap-3 overflow-y-auto">
          {mobileSheet === "menu" &&
            menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#131417]/80 hover:bg-[#1d1e21]/80 transition-all text-gray-200 font-medium"
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          {mobileSheet === "login" && (
            <Link
              href="/signin"
              className="w-full bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 p-3 rounded-xl text-white text-center font-bold tracking-wide shadow-[0_0_10px_#ff7b00]/50 transition-transform hover:scale-105"
            >
              ورود با ایمیل
            </Link>
          )}
          {mobileSheet === "casino" && (
            <div className="p-3 text-gray-200 text-center text-lg">
              🎰 بازی‌های کازینو
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .neon-text {
          text-shadow: 0 0 10px #ff7b00, 0 0 20px #ff7b00;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}
