"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CirclesWithBar } from "react-loader-spinner";
import Link from "next/link";
import {
  FiTrophy,
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit,
  FiTrash2,
  FiEye,
  FiPlay,
  FiPause,
  FiStop,
  FiCalendar,
  FiUsers,
  FiDollarSign,
} from "react-icons/fi";

export default function TournamentsManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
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

      loadTournaments();
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.push("/dashboard");
    }
  };

  const loadTournaments = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/admin/tournaments?page=${currentPage}&search=${searchTerm}&status=${filterStatus}`
      );
      const data = await res.json();

      if (data.success) {
        setTournaments(data.tournaments);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error("Error loading tournaments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadTournaments();
    }
  }, [currentPage, searchTerm, filterStatus]);

  const handleStatusChange = async (tournamentId, newStatus) => {
    try {
      setIsProcessing(true);
      const res = await fetch("/api/admin/tournaments/change-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tournamentId, status: newStatus }),
      });

      const data = await res.json();

      if (data.success) {
        setTournaments(
          tournaments.map((tournament) =>
            tournament._id === tournamentId
              ? { ...tournament, status: newStatus }
              : tournament
          )
        );
        alert(`وضعیت تورنومنت به ${getStatusText(newStatus)} تغییر یافت`);
      } else {
        alert(data.error || "خطا در تغییر وضعیت تورنومنت");
      }
    } catch (error) {
      console.error("Error changing tournament status:", error);
      alert("خطا در تغییر وضعیت تورنومنت");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteTournament = async (tournamentId) => {
    if (!confirm("آیا مطمئن هستید که می‌خواهید این تورنومنت را حذف کنید؟")) {
      return;
    }

    try {
      setIsProcessing(true);
      const res = await fetch("/api/admin/tournaments/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tournamentId }),
      });

      const data = await res.json();

      if (data.success) {
        setTournaments(
          tournaments.filter((tournament) => tournament._id !== tournamentId)
        );
        alert("تورنومنت با موفقیت حذف شد");
      } else {
        alert(data.error || "خطا در حذف تورنومنت");
      }
    } catch (error) {
      console.error("Error deleting tournament:", error);
      alert("خطا در حذف تورنومنت");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      UPCOMING: "آینده",
      ACTIVE: "فعال",
      FINISHED: "پایان یافته",
      CANCELLED: "لغو شده",
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      UPCOMING: "bg-blue-500/20 text-blue-400",
      ACTIVE: "bg-green-500/20 text-green-400",
      FINISHED: "bg-gray-500/20 text-gray-400",
      CANCELLED: "bg-red-500/20 text-red-400",
    };
    return colorMap[status] || "bg-gray-500/20 text-gray-400";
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
            در حال بارگذاری تورنومنت‌ها...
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
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="text-orange-400 hover:text-orange-300 transition-colors"
              >
                ← بازگشت
              </button>
              <h1 className="text-3xl md:text-4xl font-bold text-orange-400">
                مدیریت تورنومنت‌ها
              </h1>
            </div>
            <Link
              href="/admin/tournaments/create"
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
            >
              <FiPlus size={20} />
              ایجاد تورنومنت جدید
            </Link>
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
                  placeholder="جستجو در عنوان تورنومنت..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 bg-[#1a1b1f] border border-[#2a2b2f] rounded-lg text-white focus:outline-none focus:border-orange-500"
              >
                <option value="ALL">همه وضعیت‌ها</option>
                <option value="UPCOMING">آینده</option>
                <option value="ACTIVE">فعال</option>
                <option value="FINISHED">پایان یافته</option>
                <option value="CANCELLED">لغو شده</option>
              </select>
            </div>
          </div>
        </div>

        {/* جدول تورنومنت‌ها */}
        <div className="bg-[#131417] rounded-xl border border-[#2a2b2f] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1b1f]">
                <tr>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    عنوان
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    وضعیت
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    شرکت‌کنندگان
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    جایزه
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    تاریخ شروع
                  </th>
                  <th className="px-6 py-4 text-right text-gray-300 font-semibold">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {tournaments.map((tournament) => (
                  <tr
                    key={tournament._id}
                    className="border-t border-[#2a2b2f] hover:bg-[#1a1b1f]/50"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">
                          {tournament.title}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {tournament.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          tournament.status
                        )}`}
                      >
                        {getStatusText(tournament.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiUsers className="text-blue-400" size={16} />
                        <span className="text-white">
                          {tournament.currentParticipants}/
                          {tournament.maxParticipants}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiDollarSign className="text-green-400" size={16} />
                        <span className="text-green-400 font-medium">
                          {tournament.prizePool.toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiCalendar className="text-gray-400" size={16} />
                        <span className="text-gray-300">
                          {new Date(tournament.startDate).toLocaleDateString(
                            "fa-IR"
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {tournament.status === "UPCOMING" && (
                          <button
                            onClick={() =>
                              handleStatusChange(tournament._id, "ACTIVE")
                            }
                            disabled={isProcessing}
                            className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors"
                            title="شروع تورنومنت"
                          >
                            <FiPlay size={18} />
                          </button>
                        )}
                        {tournament.status === "ACTIVE" && (
                          <button
                            onClick={() =>
                              handleStatusChange(tournament._id, "FINISHED")
                            }
                            disabled={isProcessing}
                            className="p-2 text-yellow-400 hover:bg-yellow-500/20 rounded-lg transition-colors"
                            title="پایان تورنومنت"
                          >
                            <FiStop size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteTournament(tournament._id)}
                          disabled={isProcessing}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="حذف تورنومنت"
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
