"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { FiCreditCard, FiGift, FiPlay, FiActivity } from "react-icons/fi";
import { CirclesWithBar } from "react-loader-spinner";
import { useSubscription } from "src/context/SubscriptionContext";
import Link from "next/link";

// کامپوننت اشتراک داینامیک
function DashboardSubscription() {
  const { subscription, subscriptionExpiresAt } = useSubscription();
  const [derivedSubscription, setDerivedSubscription] = useState(subscription);
  const [derivedExpiresAt, setDerivedExpiresAt] = useState(
    subscriptionExpiresAt
  );

  useEffect(() => {
    setDerivedSubscription(subscription);
    setDerivedExpiresAt(subscriptionExpiresAt);
  }, [subscription, subscriptionExpiresAt]);

  // fallback: اگر از کانتکست مقدار نگرفتیم، از /api/profile بخوانیم
  useEffect(() => {
    if (derivedSubscription && derivedExpiresAt) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.subscription) setDerivedSubscription(data.subscription);
        if (data.subscriptionExpiresAt)
          setDerivedExpiresAt(new Date(data.subscriptionExpiresAt));
      } catch (_) {}
    })();
    return () => {
      cancelled = true;
    };
  }, [derivedSubscription, derivedExpiresAt]);

  const remainingDays = derivedExpiresAt
    ? Math.max(
        0,
        Math.ceil((derivedExpiresAt - new Date()) / (1000 * 60 * 60 * 24))
      )
    : null;
  const remainingDaysFa =
    remainingDays !== null ? remainingDays.toLocaleString("fa-IR") : null;

  return (
    <div className="bg-[#131417] p-4 rounded-xl w-56 md:w-64 text-center border border-[#2a2b2f]">
      <p className="text-gray-400 text-sm">اشتراک</p>
      {derivedSubscription ? (
        <div>
          <p className="text-green-400 font-bold">
            <b>{derivedSubscription}</b>
          </p>
          {remainingDays !== null && (
            <>
              <div
                className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
                  remainingDays === 0
                    ? "bg-red-500/10 text-red-300 border-red-500/40"
                    : "bg-emerald-500/10 text-emerald-300 border-emerald-500/40"
                }`}
              >
                <span>{remainingDays === 0 ? "⏰" : "✅"}</span>
                <span>
                  {remainingDays === 0
                    ? "منقضی شده"
                    : `${remainingDaysFa} روز باقی‌مانده`}
                </span>
              </div>
              <p className="text-xs text-yellow-400 mt-1">
                Debug: ctxExp={String(subscriptionExpiresAt)}
                <br />
                sessExp={String(session?.user?.subscriptionExpiresAt)}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <p className="text-red-500 font-bold">اشتراک ندارید</p>
          <Link
            href="/subscription"
            className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-700 rounded-md text-sm font-bold hover:from-orange-600 hover:to-orange-800"
          >
            خرید اشتراک
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const {
    subscription: ctxSubscription,
    subscriptionExpiresAt: ctxSubscriptionExpiresAt,
  } = useSubscription();
  const [walletAmount, setWalletAmount] = useState(0);
  const [transactionsList, setTransactionsList] = useState([]);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const {
    name,
    email,
    createdAt = new Date(),
    level = "کاربر عادی",
    wallet = 0,
    subscription = "غیرفعال",
    games = [],
    transactions = [],
  } = session?.user || {};

  useEffect(() => {
    if (session?.user?.wallet !== undefined)
      setWalletAmount(session.user.wallet);
    if (session?.user?.transactions !== undefined)
      setTransactionsList(session.user.transactions);
  }, [session]);

  console.log("CTX", {
    ctxSubscription: ctxSubscription,
    ctxSubscriptionExpiresAt: ctxSubscriptionExpiresAt,
    subscriptionFromProfile: session?.user?.subscription,
    expiresAtFromProfile: session?.user?.subscriptionExpiresAt,
  });

  if (status === "loading")
    return (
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
    );

  if (!session) return <p className="text-white p-8">لطفا وارد شوید</p>;

  // نشان دادن خلاصه روزهای باقی‌مانده زیر نام کاربر
  const topRemainingDays = ctxSubscriptionExpiresAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(ctxSubscriptionExpiresAt) - new Date()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : null;
  const topRemainingDaysFa =
    topRemainingDays !== null ? topRemainingDays.toLocaleString("fa-IR") : null;

  const handlePayment = async (amount) => {
    if (!amount) return;

    setIsProcessingPayment(true);
    try {
      const res = await fetch("/api/wallet/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, amount }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.log("Server returned:", text);
        alert("خطا در سرور");
        return;
      }

      const data = await res.json();

      if (data.wallet !== undefined) setWalletAmount(data.wallet);
      if (data.transactions) setTransactionsList(data.transactions);

      setShowWalletModal(false);
      setSelectedAmount(null);

      alert("کیف پول با موفقیت شارژ شد ✅");
    } catch (err) {
      console.error(err);
      alert("خطا در اتصال به سرور");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen mt-10 p-4 md:p-8 bg-[#0b0b0e] text-white flex flex-col gap-6">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            سلام،{" "}
            <span className="text-orange-500">{name || email || "کاربر"}</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            عضویت از: {new Date(createdAt).toLocaleDateString("fa-IR")}
          </p>
          {ctxSubscription && topRemainingDays !== null && (
            <div
              className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
                topRemainingDays === 0
                  ? "bg-red-500/10 text-red-300 border-red-500/40"
                  : "bg-emerald-500/10 text-emerald-300 border-emerald-500/40"
              }`}
            >
              <span>{topRemainingDays === 0 ? "⏰" : "✅"}</span>
              <span>
                {topRemainingDays === 0
                  ? "اشتراک منقضی شده"
                  : `${topRemainingDaysFa} روز از اشتراک باقی‌مانده`}
              </span>
            </div>
          )}
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-[#131417] p-3 rounded-xl w-32 md:w-36 text-center border border-[#2a2b2f]">
            <p className="text-gray-400 text-sm">سطح کاربر</p>
            <p className="text-orange-500 font-bold">{level}</p>
          </div>

          <DashboardSubscription />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <Link
          href="/subscription"
          className="flex flex-col items-center bg-[#131417] p-4 rounded-xl border border-[#2a2b2f] hover:bg-[#1a1b1f] transition cursor-pointer"
        >
          <FiGift size={24} className="text-orange-500 mb-2" />
          <p className="text-gray-300 text-sm text-center">مدیریت اشتراک</p>
        </Link>
        <div className="flex flex-col items-center bg-[#131417] p-4 rounded-xl border border-[#2a2b2f] hover:bg-[#1a1b1f] transition cursor-pointer">
          <FiPlay size={24} className="text-orange-500 mb-2" />
          <p className="text-gray-300 text-sm text-center">شروع بازی</p>
        </div>
        <div className="flex flex-col items-center bg-[#131417] p-4 rounded-xl border border-[#2a2b2f] hover:bg-[#1a1b1f] transition cursor-pointer">
          <FiActivity size={24} className="text-orange-500 mb-2" />
          <p className="text-gray-300 text-sm text-center">تراکنش‌ها</p>
        </div>
        <div
          onClick={() => setShowWalletModal(true)}
          className="flex flex-col items-center bg-[#131417] p-4 rounded-xl border border-[#2a2b2f] hover:bg-[#1a1b1f] transition cursor-pointer"
        >
          <FiCreditCard size={24} className="text-orange-500 mb-2" />
          <p className="text-gray-300 text-sm text-center">شارژ کیف پول</p>
        </div>
      </div>

      {/* بازی‌های من */}
      <div className="bg-[#131417] p-4 rounded-xl border border-[#2a2b2f]">
        <h2 className="text-orange-500 font-bold mb-2 text-lg">
          🎮 بازی‌های من
        </h2>
        {games.length === 0 ? (
          <p className="text-gray-400 text-sm">هنوز بازی‌ای انجام نشده</p>
        ) : (
          <ul className="flex flex-col gap-2 text-gray-300 text-sm">
            {games.map((game, idx) => (
              <li
                key={idx}
                className="p-2 bg-[#0d0d10] rounded-lg border border-[#2a2b2f]"
              >
                {game}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* راهنمای شروع */}
      <div className="bg-[#131417] p-4 rounded-xl border border-[#2a2b2f]">
        <h2 className="text-orange-500 font-bold mb-2 text-lg">
          🚀 راهنمای شروع
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-gray-300 text-sm">
          <div className="flex flex-col items-center p-3 bg-[#0d0d10] rounded-lg border border-[#2a2b2f]">
            <FiCreditCard size={20} className="mb-1 text-orange-500" />
            <p>شارژ کیف پول</p>
          </div>
          <div className="flex flex-col items-center p-3 bg-[#0d0d10] rounded-lg border border-[#2a2b2f]">
            <FiGift size={20} className="mb-1 text-orange-500" />
            <p>مدیریت اشتراک</p>
          </div>
          <div className="flex flex-col items-center p-3 bg-[#0d0d10] rounded-lg border border-[#2a2b2f]">
            <FiPlay size={20} className="mb-1 text-orange-500" />
            <p>شروع بازی</p>
          </div>
        </div>
      </div>

      {/* تراکنش‌های اخیر */}
      <div className="bg-[#131417] p-4 rounded-xl border border-[#2a2b2f]">
        <h2 className="text-orange-500 font-bold mb-2 text-lg">
          💳 تراکنش‌های اخیر
        </h2>
        <ul className="flex flex-col gap-2 text-gray-300 text-sm">
          {transactionsList.length === 0 ? (
            <p className="text-gray-400 text-sm">تراکنشی موجود نیست</p>
          ) : (
            transactionsList.map((tx, idx) => (
              <li
                key={idx}
                className="p-2 bg-[#0d0d10] rounded-lg border border-[#2a2b2f]"
              >
                {`${
                  tx.type === "topup" ? "شارژ کیف پول" : tx.type
                } - ${tx.amount.toLocaleString("fa-IR")} ${
                  tx.currency
                } - ${new Date(tx.createdAt).toLocaleDateString(
                  "fa-IR"
                )} ${new Date(tx.createdAt).toLocaleTimeString("fa-IR")}`}
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Modal کیف پول */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center h-screen">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowWalletModal(false)}
          ></div>
          <div className="relative bg-[#1a1b1f] p-6 rounded-2xl w-full max-w-sm shadow-lg border border-[#2a2b2f] flex flex-col gap-4 z-10">
            <h2 className="text-xl font-bold text-white text-center mb-2">
              💰 شارژ کیف پول
            </h2>
            <p className="text-gray-400 text-center mb-4">
              یک مبلغ را انتخاب کنید
            </p>

            <div className="flex flex-col gap-3">
              {[50000, 100000, 200000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setSelectedAmount(amt)}
                  className={`w-full py-3 border rounded-lg font-bold transition ${
                    selectedAmount === amt
                      ? "bg-orange-500 text-black border-orange-500"
                      : "bg-[#131417] text-white border-[#2a2b2f] hover:bg-[#1a1b1f]"
                  }`}
                >
                  {amt.toLocaleString("fa-IR")} تومان
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePayment(selectedAmount)}
              disabled={!selectedAmount || isProcessingPayment}
              className={`w-full py-3 rounded-lg font-bold transition ${
                selectedAmount && !isProcessingPayment
                  ? "bg-green-500 hover:bg-green-600 text-black"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              {isProcessingPayment ? (
                <div className="flex items-center justify-center gap-2">
                  <CirclesWithBar
                    height={20}
                    color="#ffffff"
                    outerCircleColor="#ffffff"
                    innerCircleColor="#ffffff"
                    barColor="#ffffff"
                    ariaLabel="circles-with-bar-loading"
                    visible={true}
                  />
                  در حال پردازش...
                </div>
              ) : (
                "پرداخت"
              )}
            </button>

            <button
              onClick={() => setShowWalletModal(false)}
              className="w-full mt-2 bg-red-500 py-3 rounded-lg hover:text-white transition"
            >
              انصراف
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
