'use client';

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { AiFillHome } from "react-icons/ai";
import { GiSpades } from "react-icons/gi";
import { FiMenu, FiX } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

export function Header() {
  const { data } = useSession();
  const pathname = usePathname();
  const [mobileSheet, setMobileSheet] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    return () => {
      document.body.style.overflowX = "auto";
    };
  }, []);

  const menuItems = [
    { name: "خانه", href: "/", icon: <AiFillHome /> },
    { name: "کازینو", href: "/games", icon: <GiSpades /> },
  ];

  // آواتار گیمینگ DiceBear
  const avatarUrl = data?.user?.email
    ? `https://api.dicebear.com/9.x/adventurer/svg?seed=${data.user.email}`
    : null;

  return (
    <>
      {/* Sidebar دسکتاپ */}
      <aside className="fixed right-0 top-0 h-full w-64 bg-[#1d1e21] z-20 hidden lg:block">
        <div className="p-4">
          <h2 className="text-lg font-bold text-white">منوی اصلی</h2>
          <ul className="mt-3 text-white space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li
                  key={item.href}
                  className={`flex items-center p-2 rounded-lg cursor-pointer gap-2 transition-colors duration-200 hover:bg-[#0b0b0d] ${
                    isActive ? "bg-[#2a2b2f] border-r-1 border-orange-400" : ""
                  }`}
                >
                  {item.icon}
                  <Link href={item.href}>{item.name}</Link>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Header */}
      <header className="fixed top-0 left-0 w-full lg:w-[calc(100%-256px)] h-12 bg-[#1d1e21] shadow-sm z-10 flex items-center justify-between px-4 lg:px-6 text-white">
        <div className="font-bold text-lg">🎮 GameZone</div>

        {data ? (
          <div className="relative">
            <img
              src={avatarUrl}
              alt="User Avatar"
              className="w-9 h-9 rounded-full border-2 border-orange-500 cursor-pointer hover:scale-105 transition"
              onClick={() => setMenuOpen(!menuOpen)}
            />
            {menuOpen && (
              <div className="absolute left-0 mt-2 bg-[#2a2b2f] border border-gray-700 rounded-lg shadow-lg w-40">
                <Link
                  href="/dashboard"
                  className="block px-4 py-2 text-sm text-gray-200 hover:bg-[#1d1e21] transition"
                >
                  داشبورد
                </Link>
                <Link
                  href="/profile"
                  className="block px-4 py-2 text-sm text-gray-200 hover:bg-[#1d1e21] transition"
                >
                  پروفایل
                </Link>
                <button
                  onClick={() => signOut()}
                  className="w-full text-right px-4 py-2 text-sm text-red-400 hover:bg-[#1d1e21] transition"
                >
                  خروج
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-4">
            <Link href="/signin" className="hover:text-orange-400">
              ورود
            </Link>
            <Link
              href="/signup"
              className="bg-orange-500 hover:bg-orange-600 text-black font-semibold rounded-sm px-3 py-1"
            >
              ثبت‌نام
            </Link>
          </div>
        )}
      </header>

      {/* Bottom Bar موبایل */}
      <div className="fixed bottom-0 left-0 w-full bg-[#1d1e21] z-30 lg:hidden flex justify-around items-center h-14 border-t border-gray-700 text-white">
        <button onClick={() => setMobileSheet("login")} className="flex flex-col items-center">
          ورود
        </button>
        <button onClick={() => setMobileSheet("casino")} className="flex flex-col items-center">
          کازینو
        </button>
        <button onClick={() => setMobileSheet("menu")} className="flex flex-col items-center">
          <FiMenu size={20} />
          منو
        </button>
      </div>

      {/* Bottom Sheet موبایل */}
      <div
        className={`fixed bottom-0 left-0 w-full bg-[#1d1e21] z-40 transition-transform duration-300 ${
          mobileSheet ? "translate-y-0" : "translate-y-full"
        } lg:hidden rounded-t-lg shadow-xl`}
        style={{ maxHeight: "70vh" }}
      >
        <div className="p-4 flex justify-between items-center border-b border-gray-700">
          <h3 className="text-white font-bold">
            {mobileSheet === "menu"
              ? "منو"
              : mobileSheet === "login"
              ? "ورود"
              : "کازینو"}
          </h3>
          <button onClick={() => setMobileSheet(null)}>
            <FiX size={24} className="text-white" />
          </button>
        </div>
        <div className="p-4 flex flex-col gap-3 overflow-y-auto">
          {mobileSheet === "menu" &&
            menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 p-3 rounded-lg hover:bg-[#0b0b0d] transition-colors"
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          {mobileSheet === "login" && (
            <div className="flex flex-col gap-3">
              <Link
                href="/signin"
                className="w-full bg-orange-500 hover:bg-orange-600 p-3 rounded-lg text-white text-center"
              >
                ورود با ایمیل
              </Link>
            </div>
          )}
          {mobileSheet === "casino" && (
            <div className="p-3 text-white">🎰 بازی‌های کازینو</div>
          )}
        </div>
      </div>
    </>
  );
}
