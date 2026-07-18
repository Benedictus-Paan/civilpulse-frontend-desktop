"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";

interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
}

export default function UserManagementPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user: currentUser, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  
  // Edit modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    displayName: "",
    role: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  
  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const userRole = currentUser?.role;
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

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Trigger fetch only once
  useEffect(() => {
    if (!hasFetched && isLoggedIn && isAdminOrSuperAdmin) {
      setHasFetched(true);
      fetchUsers();
    }
  }, [hasFetched, isLoggedIn, isAdminOrSuperAdmin, fetchUsers]);

  // Open edit modal
  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      username: user.username,
      email: user.email,
      displayName: user.displayName || "",
      role: user.role,
    });
    setEditError("");
    setIsEditModalOpen(true);
  };

  // Handle edit form change
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  // Submit edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError("");

    try {
      await api.put(`/users/${selectedUser?.id}`, editForm);
      setIsEditModalOpen(false);
      fetchUsers(); // Refresh list
    } catch (err: any) {
      setEditError(err.response?.data?.message || "Failed to update user");
    } finally {
      setEditLoading(false);
    }
  };

  // Open delete modal
  const handleDeleteClick = (user: User) => {
    setUserToDelete(user);
    setDeleteError("");
    setIsDeleteModalOpen(true);
  };

  // Submit delete
  const handleDeleteSubmit = async () => {
    if (!userToDelete) return;
    
    setDeleteLoading(true);
    setDeleteError("");

    try {
      await api.delete(`/users/${userToDelete.id}`);
      setIsDeleteModalOpen(false);
      fetchUsers(); // Refresh list
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      member: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      worker: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      superadmin: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    };
    return colors[role] || "bg-gray-100 text-gray-700";
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
          User Management
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage all users in the system
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
              <tr>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">ID</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Username</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Email</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Display Name</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Role</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Joined</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{user.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{user.username}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{user.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{user.displayName || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(user)}
                        className="rounded-lg p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        title="Edit"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(user)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Delete"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              No users found.
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} className="max-w-md p-5 lg:p-6">
        <form onSubmit={handleEditSubmit}>
          <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
            Edit User
          </h4>
          
          {editError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {editError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <Label>Username</Label>
              <Input
                name="username"
                value={editForm.username}
                onChange={handleEditChange}
                required
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                name="email"
                type="email"
                value={editForm.email}
                onChange={handleEditChange}
                required
              />
            </div>
            <div>
              <Label>Display Name</Label>
              <Input
                name="displayName"
                value={editForm.displayName}
                onChange={handleEditChange}
              />
            </div>
            <div>
              <Label>Role</Label>
              <select
                name="role"
                value={editForm.role}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                required
              >
                <option value="member">Member</option>
                <option value="worker">Worker</option>
                {isSuperAdmin() && <option value="admin">Admin</option>}
              </select>
              {!isSuperAdmin() && editForm.role === "admin" && (
                <p className="text-xs text-yellow-500 mt-1">Only Super Admin can create/edit admin roles</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <Button size="sm" variant="outline" onClick={() => setIsEditModalOpen(false)} type="button">
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={editLoading}>
              {editLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} className="max-w-md p-5 lg:p-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <svg className="h-6 w-6 text-red-600 dark:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
            Delete User
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Are you sure you want to delete <span className="font-semibold">{userToDelete?.username}</span>? This action cannot be undone.
          </p>
          
          {deleteError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {deleteError}
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <Button size="sm" variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleDeleteSubmit} disabled={deleteLoading} className="bg-red-600 hover:bg-red-700">
              {deleteLoading ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}