  "use client";

  import { useEffect, useState } from "react";
  import { useParams, useRouter } from "next/navigation";
  import api from "@/lib/axios";
  import { useAuth } from "@/hooks/useAuth";
  import Button from "@/components/ui/button/Button";
  import CommentBubble from "@/components/comment/CommentBubble";
  import SubmitProgressModal from "@/components/report/SubmitProgressModal";

  interface ReportDetail {
    id: number;
    title: string;
    description: string;
    imageUrl: string | null;
    status: string;
    proofUrl: string | null;
    proofNote: string | null;
    createdAt: string;
    user: { id: number; displayName: string };
    assignedTo: number | null;
    category: { id: number; name: string; icon: string } | null;
    comments: Array<{
      id: number;
      content: string;
      createdAt: string;
      user: { id: number; displayName: string };
    }>;
    upvotes: Array<{ id: number; userId: number }>;
  }

  interface WorkerInfo {
    id: number;
    displayName: string;
  }

  export default function ReportDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { isLoggedIn, user: currentUser } = useAuth();
    const [report, setReport] = useState<ReportDetail | null>(null);
    const [workerInfo, setWorkerInfo] = useState<WorkerInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [upvoteCount, setUpvoteCount] = useState(0);
    const [isUpvoted, setIsUpvoted] = useState(false);
    const [newComment, setNewComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

    // Check if current user is the assigned worker
    const isAssignedWorker = report?.assignedTo === currentUser?.id;
    
    // Check if submit button should be shown (only when status is pending)
    const showSubmitButton = isAssignedWorker && report?.status === "in_progress";

    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Get report detail
        const res = await api.get(`/reports/${id}`);
        const reportData = res.data;
        setReport(reportData);
        setUpvoteCount(reportData.upvotes?.length || 0);

        // 2. If assignedTo exists, fetch worker info from public users endpoint
        if (reportData.assignedTo) {
          try {
            const workerRes = await api.get(`/users/public/${reportData.assignedTo}`);
            setWorkerInfo(workerRes.data);
          } catch (err) {
            console.error("Failed to fetch worker info", err);
          }
        }

        // 3. Check upvote status if logged in
        if (isLoggedIn) {
          try {
            const statusRes = await api.get(`/upvotes/status/${id}`);
            setIsUpvoted(statusRes.data.isUpvoted);
          } catch (err) {}
        }
      } catch (err) {
        console.error("Failed to fetch report", err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchData();
    }, [id]);

    const handleUpvote = async () => {
      if (!isLoggedIn) {
        router.push("/signin");
        return;
      }
      try {
        const res = await api.post(`/upvotes/toggle/${id}`);
        if (res.data.action === "added") {
          setUpvoteCount((prev) => prev + 1);
          setIsUpvoted(true);
        } else {
          setUpvoteCount((prev) => prev - 1);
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
          reportId: parseInt(id as string),
        });
        setReport((prev) =>
          prev
            ? { ...prev, comments: [res.data.comment, ...prev.comments] }
            : prev
        );
        setNewComment("");
      } catch (err) {
        console.error("Failed to post comment", err);
      } finally {
        setSubmitting(false);
      }
    };

    const formatDate = (dateStr: string) => {
      return new Date(dateStr).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const getStatusLabel = (status: string) => {
      const map: Record<string, string> = {
        pending: "Pending",
        in_progress: "In Progress",
        waiting_confirmation: "Awaiting Confirmation",
        completed: "Completed",
      };
      return map[status] || status;
    };

    if (loading) {
      return (
        <div className="flex justify-center py-20">
          <div className="text-gray-500">Loading report...</div>
        </div>
      );
    }

    if (!report) {
      return (
        <div className="text-center py-20">
          <p className="text-gray-500">Report not found</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Back to Home
          </Button>
        </div>
      );
    }

    return (
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <button
          onClick={() => router.back()}
          className="mb-4 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
        >
          ← Back
        </button>

        {/* Report Header */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          {report.imageUrl && (
            <div className="w-full bg-gray-100">
              <img src={report.imageUrl} alt={report.title} className="w-full object-cover max-h-96" />
            </div>
          )}

          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                {report.category && (
                  <span className="text-sm text-gray-500">
                    {report.category.icon} {report.category.name}
                  </span>
                )}
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {getStatusLabel(report.status)}
                </span>
              </div>
              <span className="text-sm text-gray-500">
                Reported by {report.user.displayName} • {formatDate(report.createdAt)}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {report.title}
            </h1>

            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-6">
              {report.description}
            </p>

            {/* Worker Response Section - Show only when there's worker info OR proof data */}
            {(workerInfo || report.proofNote || report.proofUrl || isAssignedWorker) && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Officer Response
                  </h3>
                  {/* Submit button hanya muncul jika user adalah assigned worker DAN status report adalah pending */}
                  {showSubmitButton && (
                    <button
                      onClick={() => setIsSubmitModalOpen(true)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                    >
                      Submit Progress
                    </button>
                  )}
                </div>
                {workerInfo && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Handled by: {workerInfo.displayName}
                  </p>
                )}
                {report.proofUrl && (
                  <img
                    src={report.proofUrl}
                    alt="Work Evidence"
                    className="rounded-lg max-h-64 object-cover mb-3"
                  />
                )}
                {report.proofNote && (
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {report.proofNote}
                  </p>
                )}
              </div>
            )}

            {/* Upvote Button */}
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={handleUpvote}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isUpvoted
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                }`}
              >
                👍 {upvoteCount} Upvote
              </button>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="mt-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Comments ({report.comments.length})
          </h2>

          {isLoggedIn ? (
            <form onSubmit={handleComment} className="mb-6">
              <textarea
                rows={3}
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-4 py-2 text-sm text-gray-900 dark:text-white focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <div className="flex justify-end mt-2">
                <Button type="submit" disabled={submitting} size="sm">
                  {submitting ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <button
                  onClick={() => router.push("/signin")}
                  className="text-teal-500 hover:underline"
                >
                  Login
                </button>{" "}
                to join the conversation
              </p>
            </div>
          )}

          <div className="space-y-3">
            {report.comments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No comments yet. Be the first to comment!
                </p>
              </div>
            ) : (
              report.comments.map((comment) => {
                let currentUserId: number | undefined;
                try {
                  const userStr = localStorage.getItem("user");
                  if (userStr) {
                    const user = JSON.parse(userStr);
                    currentUserId = user.id;
                  }
                } catch (err) {
                  console.error(err);
                }

                return (
                  <CommentBubble
                    key={comment.id}
                    id={comment.id}
                    content={comment.content}
                    createdAt={comment.createdAt}
                    user={comment.user}
                    currentUserId={currentUserId}
                    onCommentUpdated={fetchData}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Submit Progress Modal - Hanya muncul jika isSubmitModalOpen true */}
        {isSubmitModalOpen && (
          <SubmitProgressModal
            isOpen={isSubmitModalOpen}
            onClose={() => setIsSubmitModalOpen(false)}
            reportId={parseInt(id as string)}
            onSuccess={fetchData}
          />
        )}
      </div>
    );
  }