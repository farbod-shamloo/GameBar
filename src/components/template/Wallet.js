"use client";

import React, { useState } from "react";
import { FiCreditCard } from "react-icons/fi";
import { useWallet } from "src/context/WalletContext";
import { useSession } from "next-auth/react";
import { CirclesWithBar } from "react-loader-spinner";

export default function Wallet() {
  const { data: session } = useSession();
  const { wallet, setWallet, transactions, setTransactions } = useWallet();
  const [showModal, setShowModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const email = session?.user?.email; // ایمیل واقعی کاربر

  const handlePayment = async (amount) => {
    if (!amount || !email) return;

    setIsProcessing(true);
    try {
      const res = await fetch("/api/wallet/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, email: session.user.email }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.log("Server returned:", text);
        alert("خطا در سرور");
        return;
      }

      const data = await res.json();

      if (data.wallet !== undefined) {
        setWallet(data.wallet);
        setTransactions(data.transactions || []);
        setShowModal(false);
        setSelectedAmount(null);
        alert("کیف پول با موفقیت شارژ شد ✅");
      } else {
        alert(data.error || "خطا در شارژ کیف پول");
      }
    } catch (err) {
      console.error(err);
      alert("خطا در اتصال به سرور");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="relative flex items-center gap-2">
      {/* دکمه کیف پول با ایکون */}
      <div
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 bg-[#131417] p-2 rounded-lg border border-[#2a2b2f] cursor-pointer hover:bg-[#1a1b1f] transition"
      >
        <FiCreditCard className="text-orange-500" size={18} />
        <span className="text-green-400 font-bold">
          {(wallet || 0).toLocaleString("fa-IR")} تومان
        </span>
      </div>

      {/* مدال */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center h-screen">
          {/* پس‌زمینه بلر کل صفحه */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          ></div>

          {/* مدال */}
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
              disabled={!selectedAmount || isProcessing}
              className={`w-full py-3 rounded-lg font-bold transition ${
                selectedAmount && !isProcessing
                  ? "bg-green-500 hover:bg-green-600 text-black"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              {isProcessing ? (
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
              onClick={() => setShowModal(false)}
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
