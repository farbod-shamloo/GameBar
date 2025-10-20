"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { CirclesWithBar } from "react-loader-spinner";

const plans = [
  {
    name: "برنزی",
    duration: "۱ ماهه",
    price: "۵۹,۰۰۰ تومان",
    features: ["دسترسی به ۵ دوره", "پشتیبانی عمومی", "بدون دانلود آفلاین"],
    gradient: "from-[#cd7f32] to-[#a5662f]",
  },
  {
    name: "نقره‌ای",
    duration: "۳ ماهه",
    price: "۱۴۹,۰۰۰ تومان",
    features: [
      "دسترسی به تمام دوره‌ها",
      "پشتیبانی VIP",
      "قابلیت دانلود آفلاین",
    ],
    gradient: "from-gray-400 to-gray-600",
  },
  {
    name: "طلایی",
    duration: "۱۲ ماهه",
    price: "۳۹۹,۰۰۰ تومان",
    features: [
      "دسترسی نامحدود",
      "پشتیبانی ویژه ۲۴ ساعته",
      "دریافت آپدیت رایگان دوره‌ها",
    ],
    gradient: "from-yellow-400 to-orange-500",
  },
];

export default function SubscriptionPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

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
            در حال بارگذاری اشتراک‌ها...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-6">
      <div className="max-w-5xl mx-auto text-center">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-3xl md:text-4xl font-bold text-orange-400 mb-6"
        >
          💎 اشتراک‌های ویژه GZ
        </motion.h1>

        <p className="text-gray-400 mb-12">
          با خرید یکی از اشتراک‌های زیر به تمام آموزش‌ها و امکانات ویژه دسترسی
          پیدا کن.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2, duration: 0.6 }}
              className={`bg-[#131417]/90 backdrop-blur-xl border border-[#2a2b2f] rounded-2xl shadow-[0_0_20px_#00000070] hover:scale-105 hover:shadow-[0_0_25px_#ff7b00]/40 transition-transform`}
            >
              <div
                className={`bg-gradient-to-r ${plan.gradient} rounded-t-2xl text-center py-4 font-bold text-lg`}
              >
                {plan.name}
              </div>

              <div className="p-6">
                <p className="text-orange-400 text-xl font-bold mb-2">
                  {plan.duration}
                </p>
                <p className="text-2xl font-bold mb-4">{plan.price}</p>

                <ul className="text-gray-300 text-sm mb-6 space-y-2">
                  {plan.features.map((feature, j) => (
                    <li key={j}>• {feature}</li>
                  ))}
                </ul>

                <Link
                  href={`/checkout?plan=${plan.name}`}
                  className="block w-full bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white font-semibold rounded-md py-2 shadow-[0_0_10px_#ff7b00]/40 transition-transform hover:scale-105"
                >
                  خرید اشتراک
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
