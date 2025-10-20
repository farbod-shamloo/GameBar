"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [level, setLevel] = useState(1);
  const [wallet, setWallet] = useState(0);
  const [subscription, setSubscription] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("خطا در دریافت اطلاعات پروفایل");
        }
        const data = await res.json();
        if (!isMounted) return;
        setName(data.name || "");
        setEmail(data.email || "");
        setLevel(data.level ?? 1);
        setWallet(data.wallet ?? 0);
        setSubscription(data.subscription || "");
        // همگام‌سازی کانتکست اشتراک در صورت وجود
      } catch (e) {
        if (!isMounted) return;
        setError(e.message || "مشکلی پیش آمد");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (status === "authenticated") {
      fetchProfile();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [status]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "خطا در ذخیره تغییرات");
      setSuccess("ذخیره شد");
      await update();
    } catch (e) {
      setError(e.message || "مشکلی پیش آمد");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPass(true);
    setError("");
    setSuccess("");
    try {
      if (newPassword.length < 6) {
        throw new Error("رمز جدید باید حداقل ۶ کاراکتر باشد");
      }
      if (newPassword !== confirmPassword) {
        throw new Error("تکرار رمز جدید صحیح نیست");
      }
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "خطا در تغییر رمز عبور");
      setSuccess("رمز عبور با موفقیت تغییر کرد");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setError(e.message || "مشکلی پیش آمد");
    } finally {
      setChangingPass(false);
    }
  };

  if (status === "unauthenticated") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-white">
        برای مشاهده پروفایل باید
        <Link href="/signin" className="text-orange-400 px-2">
          وارد
        </Link>
        شوید.
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-24 text-white">
      <h1 className="text-2xl font-extrabold mb-6">پروفایل کاربر</h1>

      {loading ? (
        <div className="text-gray-300">در حال بارگذاری...</div>
      ) : (
        <div className="space-y-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-300 px-4 py-2 rounded-md">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500 text-emerald-300 px-4 py-2 rounded-md">
              {success}
            </div>
          )}

          <form
            onSubmit={handleSave}
            className="bg-[#111216] border border-[#2a2b2f] rounded-xl p-4 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">نام</label>
                <input
                  type="text"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2 outline-none focus:border-orange-500"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  ایمیل
                </label>
                <input
                  type="email"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2 text-gray-400"
                  value={email}
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">سطح</label>
                <input
                  type="number"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2 text-gray-400"
                  value={level}
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  کیف پول (تومان)
                </label>
                <input
                  type="number"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2 text-gray-400"
                  value={wallet}
                  disabled
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-300 mb-1">
                  اشتراک
                </label>
                <input
                  type="text"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2 text-gray-400"
                  value={subscription || "غیر فعال"}
                  disabled
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-md bg-gradient-to-r from-orange-500 to-orange-700 disabled:opacity-60 font-bold"
              >
                {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="bg-[#111216] border border-[#2a2b2f] rounded-xl p-4 space-y-4"
          >
            <h2 className="font-bold">تغییر رمز عبور</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  رمز فعلی
                </label>
                <input
                  type="password"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  رمز جدید
                </label>
                <input
                  type="password"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  تکرار رمز جدید
                </label>
                <input
                  type="password"
                  className="w-full bg-[#0b0b0e] border border-[#2a2b2f] rounded-md px-3 py-2"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <button
                type="submit"
                disabled={changingPass}
                className="px-4 py-2 rounded-md bg-[#2a2b2f] hover:bg-[#34363b] disabled:opacity-60"
              >
                {changingPass ? "در حال تغییر..." : "تغییر رمز"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
