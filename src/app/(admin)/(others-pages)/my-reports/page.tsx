"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import ReportCard from "@/components/report/ReportCard";
import { useAuth } from "@/hooks/useAuth";

interface Report {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  status: string;
  proofUrl: string | null;
  proofNote: string | null;
  user: { id: number; displayName: string };
  assignedTo: number | null;
  _count: { upvotes: number; comments: number };
}

export default function MyReportsPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user: currentUser } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [workerNames, setWorkerNames] = useState<Record<number, string>>({});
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
      fetchMyReports();
    }
  }, [page, isLoggedIn, currentUser]);

  const fetchMyReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports?page=${page}&limit=10`);
      
      // Filter berdasarkan userId (bukan displayName)
      const myReports = res.data.data.filter(
        (report: Report) => report.user.id === currentUser?.id
      );
      setReports(myReports);
      setTotal(myReports.length);
      setTotalPages(Math.ceil(myReports.length / 10));

      // Fetch worker names
      const workerIds = [...new Set(myReports.filter(r => r.assignedTo).map(r => r.assignedTo))];
      if (workerIds.length > 0) {
        const workerNameMap: Record<number, string> = {};
        await Promise.all(
          workerIds.map(async (id) => {
            try {
              const workerRes = await api.get(`/users/public/${id}`);
              workerNameMap[id] = workerRes.data.displayName;
            } catch (err) {
              console.error(`Failed to fetch worker ${id}`, err);
            }
          })
        );
        setWorkerNames(workerNameMap);
      }
    } catch (err) {
      console.error("Failed to fetch my reports", err);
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
          My Reports
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Reports you have submitted
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          You haven't created any reports yet.
          <button
            onClick={() => {
              const event = new CustomEvent("openCreateReportModal");
              window.dispatchEvent(event);
            }}
            className="block mx-auto mt-4 text-brand-500 hover:underline"
          >
            Create your first report
          </button>
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-4">
            You have {total} report{total !== 1 ? "s" : ""}
          </div>
          
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              id={report.id}
              status={report.status}
              title={report.title}
              userDisplayName={report.user.displayName}
              userId={report.user.id}
              userImage={report.imageUrl}
              userDescription={report.description}
              workerDisplayName={report.assignedTo ? (workerNames[report.assignedTo] || null) : null}
              workerId={report.assignedTo || null}  // ← TAMBAHKAN INI
              workerImage={report.proofUrl}
              workerDescription={report.proofNote}
              initialUpvotes={report._count.upvotes}
              commentCount={report._count.comments}
            />
          ))}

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