// components/ecommerce/EcommerceMetrics.tsx
"use client";
import React from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon, BoxIconLine, GroupIcon } from "@/icons";

interface EcommerceMetricsProps {
  stats: {
    totalReports: number;
    pendingReports: number;
    inProgressReports: number;
    completedReports: number;
    totalUsers: number;
    totalWorkers: number;
  };
}

export const EcommerceMetrics = ({ stats }: EcommerceMetricsProps) => {
  // Calculate percentages for trends (mock data for now)
  const getTrend = (current: number, previous: number) => {
    if (previous === 0) return { value: 0, type: "neutral" };
    const change = ((current - previous) / previous) * 100;
    return {
      value: Math.abs(change).toFixed(2),
      type: change >= 0 ? "success" : "error",
      icon: change >= 0 ? <ArrowUpIcon /> : <ArrowDownIcon />,
    };
  };

  const metrics = [
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />,
      trend: getTrend(stats.totalReports, 1240),
    },
    {
      title: "Pending Reports",
      value: stats.pendingReports,
      icon: <BoxIconLine className="text-gray-800 dark:text-white/90" />,
      trend: getTrend(stats.pendingReports, 45),
    },
    {
      title: "Completed Reports",
      value: stats.completedReports,
      icon: (
        <svg className="text-gray-800 dark:text-white/90" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      trend: getTrend(stats.completedReports, 380),
    },
    {
      title: "Active Workers",
      value: stats.totalWorkers,
      icon: (
        <svg className="text-gray-800 dark:text-white/90" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M17 20H22V18C22 16.3431 20.6569 15 19 15C18.0444 15 17.1931 15.4468 16.6429 16.1429M17 20H7M17 20V18C17 17.3438 16.8736 16.717 16.6429 16.1429M7 20H2V18C2 16.3431 3.34315 15 5 15C5.95556 15 6.80686 15.4468 7.35714 16.1429M7 20V18C7 17.3438 7.12636 16.717 7.35714 16.1429M12 4C13.6569 4 15 5.34315 15 7C15 8.65685 13.6569 10 12 10C10.3431 10 9 8.65685 9 7C9 5.34315 10.3431 4 12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      trend: getTrend(stats.totalWorkers, 32),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
      {metrics.map((metric, index) => (
        <div
          key={index}
          className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
            {metric.icon}
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {metric.title}
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                {metric.value.toLocaleString()}
              </h4>
            </div>
            {metric.trend.value > 0 && (
              <Badge color={metric.trend.type === "success" ? "success" : "error"}>
                {metric.trend.icon}
                {metric.trend.value}%
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};