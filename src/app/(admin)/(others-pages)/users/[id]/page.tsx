"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";

interface PublicUser {
  id: number;
  displayName: string;
  role: string;
  createdAt: string;
}

export default function PublicProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user: currentUser } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Redirect to private profile if viewing own profile
  useEffect(() => {
    if (!authLoading && isLoggedIn && currentUser && currentUser.id === parseInt(id as string)) {
      router.replace("/profile");
      return;
    }
  }, [authLoading, isLoggedIn, currentUser, id, router]);

  useEffect(() => {
    if (isLoggedIn && currentUser && currentUser.id === parseInt(id as string)) {
      return; // Don't fetch if redirecting
    }
    fetchPublicUser();
  }, [id, isLoggedIn, currentUser]);

  const fetchPublicUser = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/users/public/${id}`);
      setProfile(res.data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError("User not found");
      } else {
        setError("Failed to load user profile");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getRoleLabel = (role: string) => {
    if (role === "member") return "Member";
    if (role === "worker") return "Worker";
    return "Moderator"; // admin / superadmin
  };

  const getRoleColor = (role: string) => {
    if (role === "member") {
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    }
    if (role === "worker") {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
    }
    return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
  };

  const getUserInitial = () => {
    const name = profile?.displayName || "U";
    return name.charAt(0).toUpperCase();
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">{error || "User not found"}</p>
        <button
          onClick={() => router.back()}
          className="mt-4 text-brand-500 hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <button
        onClick={() => router.back()}
        className="mb-4 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
      >
        ← Back
      </button>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          User Profile
        </h3>

        <div className="space-y-6">
          {/* User Meta Card */}
          <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
            <div className="flex flex-col items-center gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-teal-500 flex items-center justify-center text-3xl font-bold text-white">
                {getUserInitial()}
              </div>

              <div className="text-center">
                <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
                  {profile.displayName}
                </h4>
                <div className="flex flex-col items-center gap-2">
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getRoleColor(profile.role)}`}>
                    {getRoleLabel(profile.role)}
                  </span>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Joined {formatDate(profile.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* User Info Card */}
          <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
            <h4 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white/90">
              Personal Information
            </h4>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Display Name
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {profile.displayName}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Role
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {getRoleLabel(profile.role)}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Member Since
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}