"use client";
import React from "react";
import { useRouter } from "next/navigation";

interface CommentItemProps {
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

export default function CommentItem({ id, content, createdAt, user, report }: CommentItemProps) {
  const router = useRouter();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  const handleReportClick = () => {
    router.push(`/reports/${report.id}`);
  };

  const getUserInitials = (name: string) => {
    return name.substring(0, 1).toUpperCase();
  };

  // Truncate description for preview
  const truncateText = (text: string, maxLength: number = 80) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <div className="flex gap-3 p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 w-full max-w-2xl mx-auto hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
      
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-extrabold text-lg text-white border dark:border-gray-700">
          {getUserInitials(user.displayName)}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        
        {/* Header */}
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
            {user.displayName}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {formatDate(createdAt)}
          </span>
        </div>

        {/* Reference to Report (WhatsApp-style) */}
        <button
          onClick={handleReportClick}
          className="flex rounded-md overflow-hidden bg-gray-50 dark:bg-gray-800/60 border-l-4 border-emerald-500 dark:border-emerald-600 text-left text-xs max-w-full justify-between items-stretch hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer w-full"
        >
          {/* Report Info */}
          <div className="p-2 flex flex-col justify-center min-w-0 flex-1">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate mb-0.5">
              {report.user.displayName}:
            </span>
            <span className="text-gray-500 dark:text-gray-400 line-clamp-1 italic">
              "{truncateText(report.title, 60)}"
            </span>
            <span className="text-gray-400 dark:text-gray-500 line-clamp-1 text-[11px]">
              {truncateText(report.description, 70)}
            </span>
          </div>
          
          {/* Thumbnail placeholder */}
          <div className="relative w-14 flex-shrink-0 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            {report.imageUrl ? (
              <img src={report.imageUrl} alt="Report" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
          </div>
        </button>

        {/* Comment Content */}
        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed mt-0.5">
          {content}
        </p>
      </div>
    </div>
  );
}