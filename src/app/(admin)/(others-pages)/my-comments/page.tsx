"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import CommentItem from "@/components/comment/CommentItem";
import { useAuth } from "@/hooks/useAuth";

interface Comment {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    displayName: string;
  };
  report: {
    id: number;
    title: string;
    description: string;
    imageUrl?: string | null;
    user: {
      displayName: string;
    };
  };
}

export default function MyCommentsPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user: currentUser } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push("/signin");
    }
  }, [isLoggedIn, authLoading, router]);

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      fetchMyComments();
    }
  }, [page, isLoggedIn, currentUser]);

  const fetchMyComments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports?page=${page}&limit=20`);
      const allComments: Comment[] = [];
      
      for (const report of res.data.data) {
        const commentsRes = await api.get(`/comments/report/${report.id}`);
        const userComments = commentsRes.data.filter(
          (c: any) => c.user?.id === currentUser?.id  // Filter berdasarkan userId
        );
        userComments.forEach((c: any) => {
          allComments.push({
            ...c,
            report: {
              id: report.id,
              title: report.title,
              description: report.description,
              imageUrl: report.imageUrl,
              user: report.user,
            },
          });
        });
      }
      
      setComments(allComments);
      setTotal(allComments.length);
      setTotalPages(Math.ceil(allComments.length / 10));
    } catch (err) {
      console.error("Failed to fetch my comments", err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          My Comments
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Comments you have posted on reports
        </p>
      </div>

      {comments.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          You haven't posted any comments yet.
          <button
            onClick={() => router.push("/")}
            className="block mx-auto mt-4 text-brand-500 hover:underline"
          >
            Browse reports to comment
          </button>
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-4">
            You have {total} comment{total !== 1 ? "s" : ""}
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                id={comment.id}
                content={comment.content}
                createdAt={comment.createdAt}
                user={comment.user}
                report={comment.report}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6 pb-10">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}