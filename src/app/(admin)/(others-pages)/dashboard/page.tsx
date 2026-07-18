// app/admin/dashboard/page.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import MonthlySalesChart from "@/components/ecommerce/MonthlySalesChart";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import RecentOrders from "@/components/ecommerce/RecentOrders";

interface DashboardStats {
  totalReports: number;
  pendingReports: number;
  inProgressReports: number;
  completedReports: number;
  totalUsers: number;
  totalWorkers: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalReports: 0,
    pendingReports: 0,
    inProgressReports: 0,
    completedReports: 0,
    totalUsers: 0,
    totalWorkers: 0,
  });
  const [loading, setLoading] = useState(true);

  const userRole = user?.role;
  const isAdminOrSuperAdmin = userRole === "admin" || userRole === "superadmin";

  // Auth check
  useEffect(() => {
    if (authLoading) return;
    
    if (!isLoggedIn) {
      router.push("/signin");
    } else if (!isAdminOrSuperAdmin) {
      router.push("/");
    }
  }, [authLoading, isLoggedIn, isAdminOrSuperAdmin, router]);

  // Fetch dashboard stats
  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    try {
      const allReports = await api.get("/reports?limit=100");
      const reports = allReports.data.data || [];
      
      const pendingReports = reports.filter((r: any) => r.status === "pending").length;
      const inProgressReports = reports.filter((r: any) => r.status === "in_progress").length;
      const completedReports = reports.filter((r: any) => r.status === "completed").length;

      const usersRes = await api.get("/users");
      const users = usersRes.data || [];
      const workers = users.filter((u: any) => u.role === "worker").length;

      setStats({
        totalReports: allReports.data.pagination?.total || reports.length,
        pendingReports,
        inProgressReports,
        completedReports,
        totalUsers: users.length,
        totalWorkers: workers,
      });
    } catch (err) {
      console.error("Failed to fetch dashboard stats", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn && isAdminOrSuperAdmin) {
      fetchDashboardStats();
    }
  }, [isLoggedIn, isAdminOrSuperAdmin, fetchDashboardStats]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  // Stat cards data
  const statCards = [
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: (
        <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: "blue",
      change: "+12%",
    },
    {
      title: "Pending Reports",
      value: stats.pendingReports,
      icon: (
        <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "yellow",
      change: stats.pendingReports > 0 ? `+${Math.round((stats.pendingReports / stats.totalReports) * 100)}%` : "0%",
    },
    {
      title: "In Progress",
      value: stats.inProgressReports,
      icon: (
        <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      color: "purple",
      change: stats.inProgressReports > 0 ? `+${Math.round((stats.inProgressReports / stats.totalReports) * 100)}%` : "0%",
    },
    {
      title: "Completed",
      value: stats.completedReports,
      icon: (
        <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "green",
      change: stats.completedReports > 0 ? `+${Math.round((stats.completedReports / stats.totalReports) * 100)}%` : "0%",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: (
        <svg className="w-6 h-6 text-teal-600 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: "teal",
      change: "+5%",
    },
    {
      title: "Active Workers",
      value: stats.totalWorkers,
      icon: (
        <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: "emerald",
      change: stats.totalWorkers > 0 ? `+${Math.round((stats.totalWorkers / stats.totalUsers) * 100)}%` : "0%",
    },
  ];

  return (
    <div className="p-4 md:p-6">
      {/* Welcome Section */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
          Welcome back, {user?.displayName || 'Admin'}!
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Here's what's happening with CivilPulse platform today.
        </p>
      </div>

      {/* Stats Grid - 3x2 layout */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`rounded-full bg-${card.color}-100 p-3 dark:bg-${card.color}-900/30`}>
                {card.icon}
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full dark:bg-green-900/30 dark:text-green-400">
                {card.change}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">
              {card.value}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {card.title}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-6">
          <MonthlySalesChart />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <StatisticsChart />
        </div>
      </div>
    </div>
  );
} 