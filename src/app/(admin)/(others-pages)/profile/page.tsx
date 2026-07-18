"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";

interface UserProfile {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  isBanned?: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  
  // Edit form states
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const { isOpen, openModal, closeModal } = useModal();
  const { isOpen: isDeleteOpen, openModal: openDeleteModal, closeModal: closeDeleteModal } = useModal();

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push("/signin");
    }
  }, [isLoggedIn, authLoading, router]);

  // Fetch profile data
  useEffect(() => {
    if (isLoggedIn) {
      fetchProfile();
    }
  }, [isLoggedIn]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auth/me");
      setProfile(res.data.user);
      // Initialize edit form with current values
      setEditDisplayName(res.data.user.displayName || "");
      setEditEmail(res.data.user.email);
      setEditUsername(res.data.user.username);
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    setError("");
    setSuccess("");

    // Password validation
    if (editPassword && editPassword.length < 6) {
      setError("Password must be at least 6 characters");
      setEditLoading(false);
      return;
    }

    if (editPassword && editPassword !== confirmPassword) {
      setError("Passwords do not match");
      setEditLoading(false);
      return;
    }

    try {
      const updateData: any = {
        displayName: editDisplayName,
        email: editEmail,
        username: editUsername,
      };
      if (editPassword) {
        updateData.password = editPassword;
      }

      const res = await api.put("/users/me", updateData);
      
      // Update stored user data
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        user.displayName = editDisplayName;
        user.email = editEmail;
        user.username = editUsername;
        localStorage.setItem("user", JSON.stringify(user));
      }
      
      setSuccess("Profile updated successfully");
      closeModal();
      fetchProfile(); // Refresh profile data
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setError('Please type "DELETE" to confirm account deletion');
      return;
    }

    setDeleteLoading(true);
    setError("");

    try {
      await api.delete(`/users/me`);
      
      // Clear local storage
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      
      // Logout the user
      logout();
      
      // Redirect to signup page
      router.push("/signup");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete account");
      setDeleteLoading(false);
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
    const map: Record<string, string> = {
      member: "Member",
      worker: "Worker",
      admin: "Admin",
      superadmin: "Super Admin",
    };
    return map[role] || role;
  };

  const getRoleColor = (role: string) => {
    const map: Record<string, string> = {
      member: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      worker: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      superadmin: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    };
    return map[role] || "bg-gray-100 text-gray-700";
  };

  const getUserInitial = () => {
    const name = profile?.displayName || profile?.username || "U";
    return name.charAt(0).toUpperCase();
  };

  const openDeleteModalHandler = () => {
    setDeleteConfirmText("");
    setError("");
    openDeleteModal();
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          My Profile
        </h3>
        
        <div className="space-y-6">
          {/* User Meta Card */}
          <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
                {/* Avatar */}
                <div className="w-20 h-20 rounded-full bg-teal-500 flex items-center justify-center text-2xl font-bold text-white">
                  {getUserInitial()}
                </div>
                
                <div className="order-3 xl:order-2">
                  <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
                    {profile.displayName || profile.username}
                  </h4>
                  <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getRoleColor(profile.role)}`}>
                      {getRoleLabel(profile.role)}
                    </span>
                    <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Joined {formatDate(profile.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={openModal}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
                >
                  <svg className="fill-current" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z" fill="" />
                  </svg>
                  Edit Profile
                </button>
                
                <button
                  onClick={openDeleteModalHandler}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 shadow-theme-xs hover:bg-red-100 hover:text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 lg:inline-flex lg:w-auto"
                >
                  <svg className="fill-current" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M13.75 4.75H4.25C3.83579 4.75 3.5 5.08579 3.5 5.5C3.5 5.91421 3.83579 6.25 4.25 6.25H4.75V13.75C4.75 14.9926 5.75736 16 7 16H11C12.2426 16 13.25 14.9926 13.25 13.75V6.25H13.75C14.1642 6.25 14.5 5.91421 14.5 5.5C14.5 5.08579 14.1642 4.75 13.75 4.75ZM11.75 6.25V13.75C11.75 14.1642 11.4142 14.5 11 14.5H7C6.58579 14.5 6.25 14.1642 6.25 13.75V6.25H11.75ZM7.75 2.5H10.25C10.6642 2.5 11 2.83579 11 3.25V3.5H7V3.25C7 2.83579 7.33579 2.5 7.75 2.5Z" fill="currentColor"/>
                  </svg>
                  Delete Account
                </button>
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
                  Username
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {profile.username}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Display Name
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {profile.displayName || "Not set"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Email Address
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {profile.email}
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

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Last Updated
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {formatDate(profile.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-2xl p-5 lg:p-8">
        <form onSubmit={handleUpdateProfile}>
          <h4 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white/90">
            Edit Profile
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Update your personal information
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400">
              {success}
            </div>
          )}

          <div className="space-y-5">
            <div>
              <Label>Username</Label>
              <Input
                type="text"
                placeholder="Username"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <Label>Display Name</Label>
              <Input
                type="text"
                placeholder="How others see you"
                value={editDisplayName}
                onChange={(e) => setEditDisplayName(e.target.value)}
              />
            </div>

            <div>
              <Label>Email Address</Label>
              <Input
                type="email"
                placeholder="Email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label>New Password (optional)</Label>
              <Input
                type="password"
                placeholder="Leave blank to keep current"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
              />
            </div>

            {editPassword && (
              <div>
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-8">
            <Button size="sm" variant="outline" onClick={closeModal} type="button">
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={editLoading}>
              {editLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={closeDeleteModal} className="max-w-md p-5 lg:p-8">
        <div>
          <div className="flex items-center justify-center w-20 h-12 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/20">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          
          <h4 className="mb-2 text-xl font-semibold text-center text-gray-800 dark:text-white/90">
            Delete Account
          </h4>
          <p className="mb-6 text-sm text-center text-gray-500 dark:text-gray-400">
            This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="mb-6">
            <Label>Type <span className="font-mono font-bold">DELETE</span> to confirm</Label>
            <Input
              type="text"
              placeholder="DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeDeleteModal} type="button">
              Cancel
            </Button>
            <Button 
              size="sm" 
              onClick={handleDeleteAccount} 
              disabled={deleteLoading || deleteConfirmText !== "DELETE"}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
            >
              {deleteLoading ? "Deleting..." : "Yes, Delete My Account"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}