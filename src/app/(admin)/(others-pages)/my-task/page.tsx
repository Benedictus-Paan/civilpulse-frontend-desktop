"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import ReportCard from "@/components/report/ReportCard";

interface TaskReport {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  status: string;
  proofUrl: string | null;
  proofNote: string | null;
  user: { id: number; displayName: string };
  assignedTo: number;
  _count: { upvotes: number; comments: number };
}

export default function MyTasksPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, isWorker, user: currentUser } = useAuth();
  const [tasks, setTasks] = useState<TaskReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [workerNames, setWorkerNames] = useState<Record<number, string>>({});
  const [hasFetched, setHasFetched] = useState(false);

  // Auth check
  useEffect(() => {
    if (authLoading) return;
    
    if (!isLoggedIn) {
      router.push("/signin");
    } else if (!isWorker && currentUser?.role !== "admin" && currentUser?.role !== "superadmin") {
      router.push("/");
    }
  }, [authLoading, isLoggedIn, isWorker, currentUser, router]);

  // Fetch tasks - defined once with useCallback
  const fetchMyTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/worker/reports");
      const tasksData = res.data.data || [];
      setTasks(tasksData);

      // Fetch worker names
      const workerIds = [...new Set(tasksData.filter((t: TaskReport) => t.assignedTo).map((t: TaskReport) => t.assignedTo))];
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
      console.error("Failed to fetch my tasks", err);
    } finally {
      setLoading(false);
    }
  }, []); // Empty array = function never changes

  // Trigger fetch only once when conditions are met
  useEffect(() => {
    if (!hasFetched && isLoggedIn && (isWorker || currentUser?.role === "admin" || currentUser?.role === "superadmin")) {
      setHasFetched(true);
      fetchMyTasks();
    }
  }, [hasFetched, isLoggedIn, isWorker, currentUser, fetchMyTasks]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          My Tasks
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Reports assigned to you
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          No tasks assigned yet.
          <button
            onClick={() => router.push("/")}
            className="block mx-auto mt-4 text-brand-500 hover:underline"
          >
            Browse available reports
          </button>
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-4">
            You have {tasks.length} active task{tasks.length !== 1 ? "s" : ""}
          </div>
          
          {tasks.map((task) => (
            <ReportCard
              key={task.id}
              id={task.id}
              status={task.status}
              title={task.title}
              userDisplayName={task.user.displayName}
              userId={task.user.id}
              userImage={task.imageUrl}
              userDescription={task.description}
              workerDisplayName={workerNames[task.assignedTo] || `Worker #${task.assignedTo}`}
              workerId={task.assignedTo}
              workerImage={task.proofUrl}
              workerDescription={task.proofNote}
              initialUpvotes={task._count.upvotes}
              commentCount={task._count.comments}
              assignedTo={task.assignedTo}
            />
          ))}
        </>
      )}
    </div>
  );
}   