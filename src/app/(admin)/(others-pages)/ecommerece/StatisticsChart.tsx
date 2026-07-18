// components/ecommerce/StatisticsChart.tsx
"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import ChartTab from "../common/ChartTab";
import api from "@/lib/axios";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function StatisticsChart() {
  const [statsData, setStatsData] = useState<{
    pending: number[];
    inProgress: number[];
    completed: number[];
  }>({
    pending: new Array(12).fill(0),
    inProgress: new Array(12).fill(0),
    completed: new Array(12).fill(0),
  });
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(2024);

  useEffect(() => {
    const fetchStatsData = async () => {
      try {
        const response = await api.get("/reports?limit=1000");
        const reports = response.data.data || [];
        
        // Initialize monthly arrays
        const pending = new Array(12).fill(0);
        const inProgress = new Array(12).fill(0);
        const completed = new Array(12).fill(0);
        
        // Group by month and status
        reports.forEach((report: any) => {
          const date = new Date(report.createdAt);
          const month = date.getMonth();
          const year = date.getFullYear();
          
          // Only include current selected year
          if (year === selectedYear) {
            if (report.status === "pending") {
              pending[month]++;
            } else if (report.status === "in_progress") {
              inProgress[month]++;
            } else if (report.status === "completed") {
              completed[month]++;
            }
          }
        });
        
        setStatsData({ pending, inProgress, completed });
      } catch (error) {
        console.error("Failed to fetch statistics", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatsData();
  }, [selectedYear]);

  const options: ApexOptions = {
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#EAB308", "#3B82F6", "#10B981"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 350,
      type: "area",
      toolbar: {
        show: false,
      },
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 4,
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 6,
      },
    },
    grid: {
      borderColor: "#E5E7EB",
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    tooltip: {
      enabled: true,
      shared: true,
      y: {
        formatter: (val: number) => `${val} laporan`,
      },
    },
    xaxis: {
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },
    yaxis: {
      title: {
        text: "Jumlah Laporan",
        style: {
          fontSize: "12px",
        },
      },
      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },
  };

  const series = [
    {
      name: "Pending",
      data: statsData.pending,
    },
    {
      name: "In Progress",
      data: statsData.inProgress,
    },
    {
      name: "Completed",
      data: statsData.completed,
    },
  ];

  // Calculate totals
  const totalPending = statsData.pending.reduce((a, b) => a + b, 0);
  const totalInProgress = statsData.inProgress.reduce((a, b) => a + b, 0);
  const totalCompleted = statsData.completed.reduce((a, b) => a + b, 0);
  const grandTotal = totalPending + totalInProgress + totalCompleted;

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200 rounded dark:bg-gray-700"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Statistik Laporan per Status 📈
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Tren status laporan dari waktu ke waktu
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedYear(2023)}
            className={`px-3 py-1 text-sm rounded-lg transition-colors ${
              selectedYear === 2023
                ? "bg-brand-500 text-white"
                : "border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700"
            }`}
          >
            2023
          </button>
          <button
            onClick={() => setSelectedYear(2024)}
            className={`px-3 py-1 text-sm rounded-lg transition-colors ${
              selectedYear === 2024
                ? "bg-brand-500 text-white"
                : "border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700"
            }`}
          >
            2024
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-4">
        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3">
          <p className="text-xs text-yellow-600 dark:text-yellow-400">Pending</p>
          <p className="text-xl font-bold text-yellow-700 dark:text-yellow-300">{totalPending}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
          <p className="text-xs text-blue-600 dark:text-blue-400">In Progress</p>
          <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{totalInProgress}</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
          <p className="text-xs text-green-600 dark:text-green-400">Completed</p>
          <p className="text-xl font-bold text-green-700 dark:text-green-300">{totalCompleted}</p>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
          <p className="text-xs text-purple-600 dark:text-purple-400">Total</p>
          <p className="text-xl font-bold text-purple-700 dark:text-purple-300">{grandTotal}</p>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[700px]">
          <Chart options={options} series={series} type="area" height={350} />
        </div>
      </div>
    </div>
  );
}