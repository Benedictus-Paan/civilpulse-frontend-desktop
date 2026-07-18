"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/axios";
import ReportCard from "@/components/report/ReportCard";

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
  category?: { id: number; name: string; icon: string } | null;
  _count: { upvotes: number; comments: number };
}

export default function HomePage() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoriesParam = searchParams.get("categories") || "";
  
  const [reports, setReports] = useState<Report[]>([]);
  const [workerNames, setWorkerNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchReports();
  }, [page, searchQuery, categoriesParam]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (categoriesParam) params.categories = categoriesParam;
      
      const res = await api.get("/reports", { params });
      const reportsData = res.data.data;
      setReports(reportsData);
      setTotalPages(res.data.pagination.totalPages);
      setTotal(res.data.pagination.total);

      // Fetch worker names untuk semua report yang punya assignedTo
      const workerIds = [...new Set(reportsData.filter(r => r.assignedTo).map(r => r.assignedTo))];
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
      console.error("Failed to fetch reports", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Community Reports
        </h1>
        {(searchQuery || categoriesParam) && (
          <div className="text-sm text-gray-500">
            {searchQuery && (
              <span>Search: <span className="font-semibold text-gray-700 dark:text-gray-300">"{searchQuery}"</span></span>
            )}
            {searchQuery && categoriesParam && <span className="mx-2">•</span>}
            {categoriesParam && (
              <span>Category filter active</span>
            )}
            <button
              onClick={() => window.location.href = "/"}
              className="ml-2 text-brand-500 hover:underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          {(searchQuery || categoriesParam) ? (
            <>
              No reports found matching your criteria
              <button
                onClick={() => window.location.href = "/"}
                className="block mx-auto mt-4 text-brand-500 hover:underline"
              >
                Clear filters
              </button>
            </>
          ) : (
            "No reports yet. Be the first to report!"
          )}
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-4">
            Found {total} report{total !== 1 ? "s" : ""}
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
              workerId={report.assignedTo || null}
              workerImage={report.proofUrl || null}
              workerDescription={report.proofNote || null}
              initialUpvotes={report._count.upvotes}
              commentCount={report._count.comments}
              assignedTo={report.assignedTo}  
              onApply={() => fetchReports()}  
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