"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";
import { motion } from "framer-motion";

export default function CreateTournament() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    maxParticipants: 32,
    entryFee: 0,
    prizePool: 0,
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

      setIsLoading(false);
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.push("/dashboard");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "maxParticipants" ||
        name === "entryFee" ||
        name === "prizePool"
          ? parseInt(value) || 0
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.description ||
      !formData.startDate ||
      !formData.endDate
    ) {
      alert("لطفا تمام فیلدهای الزامی را پر کنید");
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      alert("تاریخ شروع باید قبل از تاریخ پایان باشد");
      return;
    }

    if (formData.maxParticipants < 2) {
      alert("حداقل 2 شرکت‌کننده لازم است");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/admin/tournaments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        alert("تورنومنت با موفقیت ایجاد شد");
        router.push("/admin/tournaments");
      } else {
        alert(data.error || "خطا در ایجاد تورنومنت");
      }
    } catch (error) {
      console.error("Error creating tournament:", error);
      alert("خطا در ایجاد تورنومنت");
    } finally {
      setIsSubmitting(false);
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
            در حال بارگذاری...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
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
              ایجاد تورنومنت جدید
            </h1>
          </div>
        </div>

        {/* فرم ایجاد تورنومنت */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-[#131417] p-8 rounded-xl border border-[#2a2b2f]"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* عنوان تورنومنت */}
              <div className="md:col-span-2">
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  عنوان تورنومنت *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="مثال: تورنومنت بزرگ بازی دوز"
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 transition-colors"
                  required
                />
              </div>

              {/* توضیحات */}
              <div className="md:col-span-2">
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  توضیحات *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="توضیحات کامل تورنومنت..."
                  rows={4}
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                  required
                />
              </div>

              {/* تاریخ شروع */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  تاریخ شروع *
                </label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                  required
                />
              </div>

              {/* تاریخ پایان */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  تاریخ پایان *
                </label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                  required
                />
              </div>

              {/* حداکثر شرکت‌کنندگان */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  حداکثر شرکت‌کنندگان
                </label>
                <input
                  type="number"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleInputChange}
                  min="2"
                  max="128"
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* هزینه ورود */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  هزینه ورود (تومان)
                </label>
                <input
                  type="number"
                  name="entryFee"
                  value={formData.entryFee}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* جایزه کل */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  جایزه کل (تومان)
                </label>
                <input
                  type="number"
                  name="prizePool"
                  value={formData.prizePool}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-3 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            {/* دکمه‌های عملیات */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                  isSubmitting
                    ? "bg-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 hover:scale-105"
                } text-white`}
              >
                {isSubmitting ? (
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
                    در حال ایجاد...
                  </div>
                ) : (
                  "ایجاد تورنومنت"
                )}
              </button>

              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                انصراف
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
