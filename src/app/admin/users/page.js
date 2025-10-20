"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";
import {
  FiUsers,
  FiSearch,
  FiFilter,
  FiEdit,
  FiTrash2,
  FiEye,
  FiUserCheck,
  FiUserX,
  FiMail,
  FiCalendar,
  FiDollarSign,
} from "react-icons/fi";

export default function UsersManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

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

      loadUsers();
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.push("/dashboard");
    }
  };

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/admin/users?page=${currentPage}&search=${searchTerm}&role=${filterRole}`
      );
      const data = await res.json();

      if (data.success) {
        setUsers(data.users);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadUsers();
    }
  }, [currentPage, searchTerm, filterRole]);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      setIsProcessing(true);
      const res = await fetch("/api/admin/users/toggle-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isActive: !currentStatus }),
      });

      const data = await res.json();

      if (data.success) {
        setUsers(
          users.map((user) =>
            user._id === userId ? { ...user, isActive: !currentStatus } : user
          )
        );
      } else {
        alert(data.error || "خطا در تغییر وضعیت کاربر");
      }
    } catch (error) {
      console.error("Error toggling user status:", error);
      alert("خطا در تغییر وضعیت کاربر");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("آیا مطمئن هستید که می‌خواهید این کاربر را حذف کنید؟")) {
      return;
    }

    try {
      setIsProcessing(true);
      const res = await fetch("/api/admin/users/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const data = await res.json();

      if (data.success) {
        setUsers(users.filter((user) => user._id !== userId));
        alert("کاربر با موفقیت حذف شد");
      } else {
        alert(data.error || "خطا در حذف کاربر");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("خطا در حذف کاربر");
    } finally {
      setIsProcessing(false);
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
            در حال بارگذاری کاربران...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white pt-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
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
              مدیریت کاربران
            </h1>
          </div>
        </div>

        {/* فیلترها و جستجو */}
        <div className="bg-[#131417] p-6 rounded-xl border border-[#2a2b2f] mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FiSearch
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="جستجو در نام، ایمیل..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
              >
                <option value="ALL">همه نقش‌ها</option>
                <option value="USER">کاربر عادی</option>
                <option value="MODERATOR">مدیر</option>
                <option value="ADMIN">ادمین</option>
              </select>
            </div>
          </div>
        </div>

        {/* جدول کاربران */}
        <div className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1b1f]">
                <tr>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    کاربر
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    نقش
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    وضعیت
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    کیف پول
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    تاریخ عضویت
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-t border-[#2a2b2f] hover:bg-[#1a1b1f]/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-700 rounded-full flex items-center justify-center text-white font-bold">
                          {user.name?.charAt(0) || user.email?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {user.name || "بدون نام"}
                          </p>
                          <p className="text-gray-400 text-sm">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === "ADMIN"
                            ? "bg-red-500/20 text-red-400"
                            : user.role === "MODERATOR"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-blue-500/20 text-blue-400"
                        }`}
                      >
                        {user.role === "ADMIN"
                          ? "ادمین"
                          : user.role === "MODERATOR"
                          ? "مدیر"
                          : "کاربر"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.isActive
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {user.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiDollarSign className="text-green-400" size={16} />
                        <span className="text-green-400 font-medium">
                          {(user.wallet || 0).toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiCalendar className="text-gray-400" size={16} />
                        <span className="text-gray-300">
                          {new Date(user.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleToggleUserStatus(user._id, user.isActive)
                          }
                          disabled={isProcessing}
                          className={`p-2 rounded-lg transition-colors ${
                            user.isActive
                              ? "text-red-400 hover:bg-red-500/20"
                              : "text-green-400 hover:bg-green-500/20"
                          }`}
                        >
                          {user.isActive ? (
                            <FiUserX size={18} />
                          ) : (
                            <FiUserCheck size={18} />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          disabled={isProcessing}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-6">
            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentPage === page
                        ? "bg-orange-500 text-white"
                        : "bg-[#131417] text-gray-300 hover:bg-[#1a1b1f]"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
