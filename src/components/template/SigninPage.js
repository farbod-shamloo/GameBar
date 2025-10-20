"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThreeDots } from "react-loader-spinner";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import toast, { Toaster } from "react-hot-toast";

export default function SigninPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const signinHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0e] relative overflow-hidden p-4">
      {/* افکت نور پشت فرم */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#ff7b00_0%,#0a0a0e_70%)] opacity-30 blur-3xl" />

      <div className="w-full max-w-sm bg-[#141418]/90 border border-[#2c2d31] rounded-2xl shadow-[0_0_30px_#00000060] p-6 backdrop-blur-xl relative z-10 animate-fade-in">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center tracking-wide">
          🚀 ورود به حساب
        </h2>

        <form className="flex flex-col gap-5" onSubmit={signinHandler}>
          {/* ایمیل */}
          <div className="relative">
            <input
              type="email"
              placeholder="ایمیل خود را وارد کنید"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
              required
            />
          </div>

          {/* رمز عبور */}
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#1c1d21] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-[0_0_15px_#ff7b0030] transition-all"
              required
            />
            <span
              onClick={() => setShowPass(!showPass)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-400 cursor-pointer"
            >
              {showPass ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          {/* فراموشی رمز */}
          <div className="text-right">
            <button
              type="button"
              className="text-sm text-gray-400 hover:text-orange-400 transition"
              onClick={() => toast("بازیابی رمز عبور فعال نیست")}
            >
              فراموشی رمز عبور؟
            </button>
          </div>

          {/* دکمه ورود */}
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
              ورود
              <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-orange-400 to-transparent opacity-0 hover:opacity-20 transition-all"></span>
            </button>
          )}
        </form>

        {/* ثبت‌نام */}
        <div className="mt-6 text-center text-gray-400">
          حساب نداری؟{" "}
          <button
            onClick={() => router.push("/signup")}
            className="text-orange-500 font-semibold hover:underline hover:text-orange-400"
          >
            ثبت‌نام
          </button>
        </div>

        {/* ورود با گوگل */}
        <div className="mt-4">
          <button
            onClick={() => signIn("google", { callbackUrl: "/" })}
            className="w-full flex items-center justify-center gap-2 bg-white text-black font-semibold p-3 rounded-lg transition-all active:scale-95 hover:bg-gray-100 border border-gray-200"
          >
            <FcGoogle size={20} />
            ورود با گوگل
          </button>
        </div>
      </div>

      <Toaster />
    </div>
  );
}
