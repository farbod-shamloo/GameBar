"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSubscription } from "src/context/SubscriptionContext";
import { CirclesWithBar } from "react-loader-spinner";

const plans = {
  برنزی: {
    duration: "۱ ماهه",
    price: "۵۹,۰۰۰ تومان",
    features: ["دسترسی به ۵ دوره", "پشتیبانی عمومی", "بدون دانلود آفلاین"],
    gradient: "from-[#cd7f32] to-[#a5662f]",
  },
  نقره‌ای: {
    duration: "۳ ماهه",
    price: "۱۴۹,۰۰۰ تومان",
    features: [
      "دسترسی به تمام دوره‌ها",
      "پشتیبانی VIP",
      "قابلیت دانلود آفلاین",
    ],
    gradient: "from-gray-400 to-gray-600",
  },
  طلایی: {
    duration: "۱۲ ماهه",
    price: "۳۹۹,۰۰۰ تومان",
    features: [
      "دسترسی نامحدود",
      "پشتیبانی ویژه ۲۴ ساعته",
      "دریافت آپدیت رایگان دوره‌ها",
    ],
    gradient: "from-yellow-400 to-orange-500",
  },
};

export default function CheckoutPage() {
  const { subscription, setSubscription, update, setSubscriptionExpiresAt } =
    useSubscription();
  const searchParams = useSearchParams();
  const planName = searchParams.get("plan");
  const plan = plans[planName];
  const [isProcessing, setIsProcessing] = useState(false);

  if (!plan) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white bg-[#0b0b0e]">
        <p className="text-lg text-gray-300 mb-6">❌ پلن مورد نظر یافت نشد.</p>
        <Link
          href="/subscription"
          className="bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded-md font-semibold transition"
        >
          بازگشت به اشتراک‌ها
        </Link>
      </div>
    );
  }

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planName }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`✅ اشتراک ${data.subscription} با موفقیت فعال شد`);

        // آپدیت session و Context → هدر بلافاصله آپدیت میشه
        await update();
        setSubscription(data.subscription);
        setSubscriptionExpiresAt(
          data.subscriptionExpiresAt
            ? new Date(data.subscriptionExpiresAt)
            : null
        );
      } else {
        alert("❌ خطا در فعال‌سازی اشتراک");
      }
    } catch (err) {
      console.error(err);
      alert("⚠️ خطایی در پرداخت رخ داد");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-[#131417]/90 backdrop-blur-xl border border-[#2a2b2f] rounded-2xl p-8 max-w-md w-full shadow-[0_0_20px_#00000070]"
      >
        <div
          className={`bg-gradient-to-r ${plan.gradient} rounded-xl text-center py-3 font-bold text-xl mb-6`}
        >
          {planName}
        </div>

        <p className="text-orange-400 font-semibold mb-2">{plan.duration}</p>
        <p className="text-3xl font-bold mb-4">{plan.price}</p>

        <ul className="text-gray-300 text-sm mb-6 space-y-2">
          {plan.features.map((f, i) => (
            <li key={i}>• {f}</li>
          ))}
        </ul>

        <button
          onClick={handlePayment}
          disabled={isProcessing}
          className={`w-full font-semibold rounded-md py-2 shadow-[0_0_10px_#ff7b00]/40 transition-transform ${
            isProcessing
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 hover:scale-105"
          } text-white`}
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
            "پرداخت و فعال‌سازی اشتراک"
          )}
        </button>

        <Link
          href="/subscription"
          className="block text-center text-gray-400 text-sm mt-4 hover:text-orange-400 transition"
        >
          بازگشت به پلن‌ها
        </Link>
      </motion.div>
    </div>
  );
}
