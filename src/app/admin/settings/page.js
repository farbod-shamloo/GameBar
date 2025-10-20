"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";

export default function AdminSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    siteName: "",
    maintenanceMode: false,
    registrationOpen: true,
    minEntryFee: 0,
    contactEmail: "",
    heroEnabled: true,
    bannerText: "",
  });

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/signin");
      return;
    }
    checkAccessAndLoad();
  }, [status, session]);

  const checkAccessAndLoad = async () => {
    try {
      const accessRes = await fetch("/api/admin/check-access");
      const access = await accessRes.json();
      if (!access.isAdmin) {
        router.push("/dashboard");
        return;
      }
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.success) setSettings(data.settings);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!data.success) alert(data.error || "خطا در ذخیره تنظیمات");
    } catch (e) {
      alert("خطا در ذخیره تنظیمات");
    } finally {
      setSaving(false);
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
            visible
          />
          <p className="text-orange-400 mt-4 text-lg font-semibold">
            در حال بارگذاری تنظیمات...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="text-orange-400 hover:text-orange-300 transition-colors"
          >
            ← بازگشت
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-orange-400">
            تنظیمات سیستم
          </h1>
        </div>

        <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f] space-y-6">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              نام سایت
            </label>
            <input
              name="siteName"
              value={settings.siteName || ""}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={!!settings.maintenanceMode}
                onChange={handleChange}
                className="w-5 h-5"
              />
              <span className="text-gray-300">حالت تعمیرات</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="registrationOpen"
                checked={!!settings.registrationOpen}
                onChange={handleChange}
                className="w-5 h-5"
              />
              <span className="text-gray-300">ثبت‌نام باز است</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                حداقل ورودی (تومان)
              </label>
              <input
                type="number"
                name="minEntryFee"
                value={settings.minEntryFee ?? 0}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                ایمیل پشتیبانی
              </label>
              <input
                name="contactEmail"
                value={settings.contactEmail || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="heroEnabled"
                checked={!!settings.heroEnabled}
                onChange={handleChange}
                className="w-5 h-5"
              />
              <span className="text-gray-300">نمایش سکشن Hero</span>
            </label>
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              متن بنر
            </label>
            <textarea
              name="bannerText"
              value={settings.bannerText || ""}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`px-6 py-3 rounded-lg font-semibold text-white ${
                saving
                  ? "bg-gray-600"
                  : "bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800"
              }`}
            >
              {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
