// components/ecommerce/DemographicCard.tsx
"use client";
import { useState, useEffect } from "react";
import { MoreDotIcon } from "@/icons";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import api from "@/lib/axios";

interface UserStats {
  citizens: number;
  workers: number;
  admins: number;
  totalUsers: number;
}

export default function DemographicCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>({
    citizens: 0,
    workers: 0,
    admins: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const response = await api.get("/users/stats");
        setUserStats(response.data);
      } catch (error) {
        console.error("Failed to fetch user stats", error);
        // Fallback data
        setUserStats({
          citizens: 1250,
          workers: 45,
          admins: 5,
          totalUsers: 1300,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserStats();
  }, []);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const demographics = [
    { label: "Citizens", value: userStats.citizens, percentage: (userStats.citizens / userStats.totalUsers) * 100 },
    { label: "Workers", value: userStats.workers, percentage: (userStats.workers / userStats.totalUsers) * 100 },
    { label: "Admins", value: userStats.admins, percentage: (userStats.admins / userStats.totalUsers) * 100 },
  ];

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded dark:bg-gray-700"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            User Demographics
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Platform user distribution
          </p>
        </div>

        <div className="relative inline-block">
          <button onClick={toggleDropdown} className="dropdown-toggle">
            <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
          <Dropdown
            isOpen={isOpen}
            onClose={closeDropdown}
            className="w-40 p-2"
          >
            <DropdownItem
              onItemClick={closeDropdown}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Export Data
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      <div className="space-y-5 mt-6">
        {demographics.map((item) => (
          <div key={item.label}>
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                {item.label}
              </p>
              <span className="text-gray-500 text-theme-xs dark:text-gray-400">
                {item.value.toLocaleString()} users
              </span>
            </div>
            <div className="relative block h-2 w-full rounded-sm bg-gray-200 dark:bg-gray-800">
              <div
                className="absolute left-0 top-0 flex h-full items-center justify-center rounded-sm bg-brand-500 text-xs font-medium text-white"
                style={{ width: `${item.percentage}%` }}
              ></div>
            </div>
            <p className="mt-1 text-right text-gray-500 text-theme-xs dark:text-gray-400">
              {item.percentage.toFixed(1)}%
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Users
          </span>
          <span className="text-lg font-bold text-gray-800 dark:text-white/90">
            {userStats.totalUsers.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}