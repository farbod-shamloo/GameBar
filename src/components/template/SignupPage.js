'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import { ThreeDots } from "react-loader-spinner";

export default function SignupPage() {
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
    strength <= 2 ? "bg-red-500" : strength <= 4 ? "bg-yellow-400" : "bg-green-500";
  const strengthText =
    strength <= 2 ? "ضعیف" : strength <= 4 ? "متوسط" : "عالی";

  const signupHandler = async (e) => {
    e.preventDefault();

    if (password !== rePassword) {
      toast.error("رمز و تکرار آن برابر نیست");
      return;
    }

    if (strength < 3) {
      toast.error(
        "رمز باید حداقل شامل حرف بزرگ، حرف کوچک، عدد و علامت باشد و حداقل ۸ کاراکتر"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      setLoading(false);

      if (res.status === 201) {
        toast.success("ثبت‌نام موفق! به صفحه ورود هدایت می‌شوید");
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
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
      <div className="w-full max-w-sm bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center">
          ثبت‌نام
        </h2>
        <form className="flex flex-col gap-4" onSubmit={signupHandler}>
          <input
            type="email"
            placeholder="ایمیل"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
            required
          />

          <div className="flex flex-col">
            <input
              type="password"
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
              required
            />
            {/* نوار قدرت پسورد */}
            {password.length > 0 && (
              <div className="mt-3">
                <div className="h-2 w-full bg-gray-600 rounded">
                  <div className={`h-2 rounded ${strengthColor}`} style={{ width: `${(strength / 5) * 100}%` }}></div>
                </div>
                <p className="text-right text-sm text-gray-300 mt-1">{strengthText}</p>
              </div>
            )}
          </div>

          <input
            type="password"
            placeholder="تکرار رمز عبور"
            value={rePassword}
            onChange={(e) => setRePassword(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
            required
          />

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
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold p-3 rounded-lg transition"
            >
              ثبت‌نام
            </button>
          )}
        </form>

        <div className="flex items-center justify-center mt-4 text-center text-gray-400 gap-2">
          <p>قبلا ثبت‌نام کردی؟ </p>
          <p className="text-orange-500 font-semibold hover:underline">
            <Link href="/signin">ورود</Link>
          </p>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
