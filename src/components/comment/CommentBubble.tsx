"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

interface CommentBubbleProps {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    displayName: string;
  };
  currentUserId?: number;
  onCommentUpdated?: () => void;
}

export default function CommentBubble({
  id,
  content,
  createdAt,
  user,
  currentUserId,
  onCommentUpdated,
}: CommentBubbleProps) {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditingSubmit, setIsEditingSubmit] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [error, setError] = useState("");

  const isOwner = currentUserId === user.id;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitialLetter = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/users/${user.id}`);
  };

  const handleEdit = async () => {
    if (!editContent.trim()) {
      setError("Comment cannot be empty");
      return;
    }

    setIsEditingSubmit(true);
    setError("");

    try {
      await api.put(`/comments/${id}`, { content: editContent });
      setIsEditing(false);
      setShowMenu(false);
      if (onCommentUpdated) onCommentUpdated();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update comment");
    } finally {
      setIsEditingSubmit(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/comments/${id}`);
      setShowDeleteModal(false);
      setShowMenu(false);
      if (onCommentUpdated) onCommentUpdated();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete comment");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditContent(content);
    setError("");
  };

  return (
    <>
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        className="max-w-md p-5 lg:p-6"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <svg
              className="h-6 w-6 text-red-600 dark:text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>
          <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
            Delete Comment
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Are you sure you want to delete this comment? This action cannot be undone.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Comment Bubble */}
      <div className="w-full max-w-3xl mx-auto p-2">
        <div className="flex gap-3 p-3.5 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm items-start relative">
          
          {/* Avatar - Clickable to profile */}
          <button
            onClick={handleProfileClick}
            className="flex-shrink-0 mt-0.5"
          >
            <div className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-sm hover:opacity-80 transition-opacity">
              {getInitialLetter(user.displayName)}
            </div>
          </button>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 flex flex-col gap-1 pr-6">
            
            {/* Header: Name & Time */}
            <div className="flex items-baseline gap-2 flex-wrap">
              <button
                onClick={handleProfileClick}
                className="font-bold text-sm text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {user.displayName}
              </button>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(createdAt)}
              </span>
              {isOwner && (
                <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded-full">
                  You
                </span>
              )}
            </div>

            {/* Comment Content or Edit Form */}
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-teal-500 focus:outline-none"
                  rows={3}
                />
                {error && <p className="text-xs text-red-500">{error}</p>}
                <div className="flex gap-2">
                  <button
                    onClick={handleEdit}
                    disabled={isEditingSubmit}
                    className="px-3 py-1 text-xs font-medium rounded-lg bg-teal-500 text-white hover:bg-teal-600 disabled:opacity-50"
                  >
                    {isEditingSubmit ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-3 py-1 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed break-words whitespace-pre-wrap">
                {content}
              </p>
            )}
          </div>

          {/* Three Dots Menu (Only for owner) */}
          {isOwner && !isEditing && (
            <div className="absolute top-3.5 right-3.5">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="text-gray-500 dark:text-gray-400 p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label="More options"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
              </button>
              
              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 overflow-hidden">
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setShowDeleteModal(true);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}