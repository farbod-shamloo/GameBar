"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThreeDots } from "react-loader-spinner";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { signIn } from "next-auth/react";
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800 p-4">
      <div className="w-full max-w-sm bg-[#1b1c1f] rounded-xl shadow-lg p-6 border border-gray-700 relative">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center">
          ورود به حساب
        </h2>
        <form className="flex flex-col gap-5" onSubmit={signinHandler}>
          <input
            type="email"
            placeholder="ایمیل"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-md shadow-orange-500/10 transition"
            required
          />

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-md shadow-orange-500/10 transition"
              required
            />
            <span
              onClick={() => setShowPass(!showPass)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-400 cursor-pointer"
            >
              {showPass ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <div className="text-right">
            <button
              type="button"
              className="text-sm text-gray-400 hover:text-orange-400 transition"
              onClick={() => toast("بازیابی رمز عبور فعال نیست")}
            >
              فراموشی رمز عبور؟
            </button>
          </div>

          {loading ? (
            <ThreeDots
              color="#ff6900"
              height={45}
              ariaLabel="three-dots-loading"
              visible={true}
              wrapperStyle={{ margin: "auto" }}
            />
          ) : (
            <button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-semibold p-3 rounded-lg transition-all shadow-md shadow-orange-500/20"
            >
              ورود
            </button>
          )}
        </form>

        <div className="mt-5 text-center text-gray-400">
          حساب نداری؟{" "}
          <button
            onClick={() => router.push("/signup")}
            className="text-orange-500 font-semibold hover:underline"
          >
            ثبت‌نام
          </button>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
