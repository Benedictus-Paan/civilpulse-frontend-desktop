"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";

interface ReportCardProps {
  id: number;
  status: string;
  title: string;
  userDisplayName: string;
  userId: number;
  userImage?: string | null;
  userDescription: string;
  workerDisplayName?: string | null;
  workerId?: number | null;
  workerImage?: string | null;
  workerDescription?: string | null;
  initialUpvotes: number;
  commentCount: number;
  assignedTo?: number | null;
  onApply?: (reportId: number) => void;
  initialComments?: Array<{
    id: number;
    content: string;
    userDisplayName: string;
    userId: number;
    createdAt: string;
  }>;
  // Tambahan props untuk customize jumlah kata
  maxWords?: number; // Default bisa diisi 30 atau sesuai kebutuhan
}

export default function ReportCard({
  id,
  status,
  title,
  userDisplayName,
  userId,
  userImage,
  userDescription,
  workerDisplayName,
  workerId,
  workerImage,
  workerDescription,
  initialUpvotes,
  commentCount,
  assignedTo,
  onApply,
  initialComments = [],
  maxWords = 30, // Default 30 kata, bisa diubah sesuai kebutuhan
}: ReportCardProps) {
  const router = useRouter();
  // const { isLoggedIn, isWorker } = useAuth();
  const { isLoggedIn, isWorker, isMember } = useAuth();
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applying, setApplying] = useState(false);
  
  
  // Fungsi untuk memotong berdasarkan jumlah kata
  const truncateByWords = (text: string, wordLimit: number) => {
    const words = text.split(/\s+/);
    if (words.length <= wordLimit) return text;
    const truncated = words.slice(0, wordLimit).join(' ');
    return truncated + '...';
  };

  const truncatedDescription = truncateByWords(userDescription, maxWords);
  const needsTruncation = userDescription.split(/\s+/).length > maxWords;

  const visibleComments = comments.slice(0, 3);
  const hasMoreComments = comments.length > 3;

   const isUserWorker = isWorker();
   const isUserMember = isMember();

  // Check if current user is worker and report is not assigned
  // const showApplyButton = isWorker && !assignedTo && !workerId;
  const showApplyButton = isUserWorker && !assignedTo && !workerId

  useEffect(() => {
    if (isLoggedIn) {
      const checkUpvoteStatus = async () => {
        try {
          const res = await api.get(`/upvotes/status/${id}`);
          setIsUpvoted(res.data.isUpvoted);
        } catch (err) {
          console.error("Failed to check upvote status", err);
        }
      };
      checkUpvoteStatus();
    }
  }, [id, isLoggedIn]);

  useEffect(() => {
    if (showComments && comments.length === 0) {
      const fetchComments = async () => {
        try {
          const res = await api.get(`/comments/report/${id}`);
          setComments(res.data);
        } catch (err) {
          console.error("Failed to fetch comments", err);
        }
      };
      fetchComments();
    }
  }, [showComments, id, comments.length]);

  const getStatusLabel = (text: string) => {
    const map: Record<string, string> = {
      pending: "Pending",
      in_progress: "In Progress",
      waiting_confirmation: "Awaiting Confirmation",
      completed: "Completed",
    };
    return map[text] || text;
  };

  const getStatusColor = (text: string) => {
    const map: Record<string, string> = {
      pending: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-400",
      completed: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400",
    };
    return map[text] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const handleUpvote = async () => {
    if (!isLoggedIn) {
      router.push("/signin");
      return;
    }

    try {
      const res = await api.post(`/upvotes/toggle/${id}`);
      if (res.data.action === "added") {
        setUpvotes((prev) => prev + 1);
        setIsUpvoted(true);
      } else {
        setUpvotes((prev) => prev - 1);
        setIsUpvoted(false);
      }
    } catch (err) {
      console.error("Failed to toggle upvote", err);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push("/signin");
      return;
    }
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post("/comments", {
        content: newComment,
        reportId: id,
      });
      setComments((prev) => [res.data.comment, ...prev]);
      setNewComment("");
    } catch (err) {
      console.error("Failed to post comment", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApply = async () => {
    if (!isLoggedIn) {
      router.push("/signin");
      return;
    }

    setApplying(true);
    try {
      await api.post(`/worker/reports/${id}/assign-self`);
      if (onApply) onApply(id);
    } catch (err: any) {
      console.error("Failed to apply", err);
      alert(err.response?.data?.message || "Failed to apply for this report");
    } finally {
      setApplying(false);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a") || target.closest(".see-more-comments")) {
      return;
    }
    router.push(`/reports/${id}`);
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/users/${userId}`);
  };

  const handleWorkerProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (workerId) router.push(`/users/${workerId}`);
  };

  const handleSeeMoreComments = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/reports/${id}`);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const userInitial = userDisplayName?.charAt(0).toUpperCase() || "?";
  const workerInitial = workerDisplayName?.charAt(0).toUpperCase() || "?";

  return (
    <div
      onClick={handleCardClick}
      className="max-w-3xl mx-auto my-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-gray-50/70 dark:bg-gray-950/40 flex items-center justify-between border-b border-gray-100 dark:border-gray-800/60">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">
            {title}
          </h3>
        </div>
        <span className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full border ${getStatusColor(status)} flex-shrink-0 ml-2`}>
          {getStatusLabel(status)}
        </span>
      </div>

      {/* Section 1: Citizen (Reporter) */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={handleProfileClick}
            className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white uppercase hover:opacity-80 transition-opacity"
          >
            {userInitial}
          </button>
          <button
            onClick={handleProfileClick}
            className="text-xs font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            {userDisplayName}
          </button>
          <span className="text-[10px] text-gray-400">Reporter (Citizen)</span>
        </div>

        {userImage && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
            <img src={userImage} alt="Report" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="mt-2.5">
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {truncatedDescription}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="relative flex py-1 items-center px-4">
        <div className="flex-grow border-t border-dashed border-gray-200 dark:border-gray-800"></div>
        <span className="flex-shrink mx-3 text-[10px] uppercase tracking-widest font-extrabold text-amber-500">
          Officer Response
        </span>
        <div className="flex-grow border-t border-dashed border-gray-200 dark:border-gray-800"></div>
      </div>

      {/* Section 2: Officer (Worker) */}
      {(workerDisplayName || workerImage || workerDescription) && (
        <div className="p-4 bg-gray-50/30 dark:bg-gray-950/10">
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={handleWorkerProfileClick}
              className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold text-white uppercase hover:opacity-80 transition-opacity"
            >
              {workerDisplayName ? workerDisplayName.charAt(0).toUpperCase() : "?"}
            </button>
            <div className="flex flex-col">
              <button
                onClick={handleWorkerProfileClick}
                className="text-xs font-bold text-gray-900 dark:text-gray-100 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-left"
              >
                {workerDisplayName || "Field Officer"}
              </button>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                Field Officer
              </span>
            </div>
          </div>

          {workerImage && (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
              <img src={workerImage} alt="Work Evidence" className="w-full h-full object-cover" />
            </div>
          )}

          {workerDescription && (
            <p className="mt-2.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {workerDescription}
            </p>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800/60 flex items-center gap-4 bg-white dark:bg-gray-900">
        {/* Apply Button - only for worker if report not assigned */}
        {showApplyButton && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleApply();
            }}
            disabled={applying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {applying ? "Applying..." : "Apply"}
          </button>
        )}

        {/* Upvote button */}
        <button
          onClick={handleUpvote}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
            isUpvoted
              ? "bg-orange-100 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill={isUpvoted ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
          </svg>
          <span>{upvotes} Upvote</span>
        </button>

        {/* Comments button */}
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
            showComments
              ? "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-1.923 2.413a4.474 4.474 0 0 0 3.203 0a4.49 4.49 0 0 0 1.503-.941c.422-.38.932-.593 1.458-.604A8.96 8.96 0 0 0 12 20.25Z" />
          </svg>
          <span>{commentCount} Comments</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="px-4 pb-4 pt-2 border-t border-gray-50 dark:border-gray-800/40 bg-gray-50/50 dark:bg-gray-950/20"
        >
          <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">
            Public Comments ({comments.length})
          </div>

          <div className="space-y-3 max-h-48 overflow-y-auto no-scrollbar mb-3">
            {visibleComments.length === 0 ? (
              <div className="text-xs text-gray-500 italic">No comments yet</div>
            ) : (
              visibleComments.map((comment) => (
                <div key={comment.id} className="text-xs text-gray-600 dark:text-gray-300">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/users/${comment.userId}`);
                    }}
                    className="font-bold text-gray-900 dark:text-white mr-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {comment.userDisplayName}:
                  </button>
                  {comment.content}
                  <span className="text-[10px] text-gray-400 ml-2">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>

          {hasMoreComments && (
            <button
              onClick={handleSeeMoreComments}
              className="see-more-comments w-full text-center py-2 text-xs text-brand-500 hover:text-brand-600 font-medium mt-2 border-t border-gray-200 dark:border-gray-700 pt-2"
            >
              See all {comments.length} comments →
            </button>
          )}

          {isLoggedIn ? (
            <form onSubmit={handleComment} className="flex gap-2 mt-3">
              <input
                type="text"
                placeholder="Write a response..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-grow text-xs px-3 py-2 border rounded-lg bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-lg transition-colors disabled:opacity-50"
              >
                Post
              </button>
            </form>
          ) : (
            <div className="text-xs text-center text-gray-500 pt-2">
              <button onClick={() => router.push("/signin")} className="text-brand-500 hover:underline">
                Login
              </button>{" "}
              to comment
            </div>
          )}
        </div>
      )}
    </div>
  );
}