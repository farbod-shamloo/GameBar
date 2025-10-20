"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import toast, { Toaster } from "react-hot-toast";
import { ThreeDots } from "react-loader-spinner";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // بررسی سطح امنیت پسورد
  const getPasswordStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[!@#$%^&*()_\-+=<>?]/.test(pwd)) score++;
    return score;
  };

  const strength = getPasswordStrength(password);
  const strengthColor =
    strength <= 2
      ? "bg-red-500"
      : strength <= 4
      ? "bg-yellow-400"
      : "bg-green-500";
  const strengthText =
    strength <= 2 ? "ضعیف" : strength <= 4 ? "متوسط" : "عالی";

  const signupHandler = async (e) => {
    e.preventDefault();

    if (password !== rePassword) {
      toast.error("رمز و تکرار آن برابر نیست");
      return;
    }

    if (strength < 3) {
      toast.error("رمز باید شامل حروف بزرگ، کوچک، عدد و علامت باشد");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      setLoading(false);

      if (res.status === 201) {
        toast.success("ثبت‌نام موفق! در حال انتقال به ورود...");
        router.push("/signin");
      } else {
        toast.error(data.error || "خطا در ثبت‌نام");
      }
    } catch (error) {
      setLoading(false);
      toast.error("خطا در اتصال به سرور");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0e] relative overflow-hidden p-4">
      {/* افکت پس‌زمینه نئون */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,#ff7b00_0%,#0a0a0e_70%)] opacity-30 blur-3xl" />

      <div className="w-full max-w-sm bg-[#141418]/90 border border-[#2c2d31] rounded-2xl shadow-[0_0_30px_#00000060] p-6 backdrop-blur-xl relative z-10 animate-fade-in">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center tracking-wide">
          🧩 ساخت حساب کاربری
        </h2>

        <form onSubmit={signupHandler} className="flex flex-col gap-5">
          {/* نام */}
          <input
            type="text"
            placeholder="نام و نام خانوادگی"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
            required
          />

          {/* ایمیل */}
          <input
            type="email"
            placeholder="ایمیل خود را وارد کنید"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
            required
          />

          {/* رمز عبور */}
          <div className="flex flex-col">
            <input
              type="password"
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
              required
            />

            {password.length > 0 && (
              <div className="mt-3">
                <div className="h-2 w-full bg-gray-700 rounded">
                  <div
                    className={`h-2 rounded transition-all duration-500 ${strengthColor}`}
                    style={{ width: `${(strength / 5) * 100}%` }}
                  ></div>
                </div>
                <p className="text-right text-sm text-gray-400 mt-1">
                  {strengthText}
                </p>
              </div>
            )}
          </div>

          {/* تکرار رمز */}
          <input
            type="password"
            placeholder="تکرار رمز عبور"
            value={rePassword}
            onChange={(e) => setRePassword(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
            required
          />

          {/* دکمه ثبت‌نام */}
          {loading ? (
            <ThreeDots
              color="#ff7b00"
              height={45}
              ariaLabel="three-dots-loading"
              visible={true}
              wrapperStyle={{ margin: "auto" }}
            />
          ) : (
            <button
              type="submit"
              className="relative w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 text-white font-semibold p-3 rounded-lg transition-all active:scale-95 shadow-[0_0_20px_#ff7b0040]"
            >
              ثبت‌نام
              <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-orange-400 to-transparent opacity-0 hover:opacity-20 transition-all"></span>
            </button>
          )}
        </form>

        {/* یا: ثبت‌نام سریع با گوگل */}
        <div className="flex items-center gap-3 my-4">
          <div className="h-px flex-1 bg-[#2c2d31]" />
          <span className="text-sm text-gray-400">یا</span>
          <div className="h-px flex-1 bg-[#2c2d31]" />
        </div>
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="w-full flex items-center justify-center gap-2 bg-white text-black font-semibold p-3 rounded-lg transition-all active:scale-95 hover:bg-gray-100 border border-gray-200"
        >
          <FcGoogle size={20} />
          ثبت‌نام سریع با گوگل
        </button>

        {/* ورود */}
        <div className="flex justify-center items-center gap-2 mt-6 text-center text-gray-400">
          <span> قبلاً حساب داری؟</span>
          <p className="text-orange-500 ">
            <Link
              href="/signin"
              className="text-orange-500 font-semibold hover:underline hover:text-orange-400"
            >
              ورود
            </Link>
          </p>
        </div>
      </div>

      <Toaster />
    </div>
  );
}
