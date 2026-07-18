"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Label from "@/components/form/Label";
import api from "@/lib/axios";

interface SubmitProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportId: number;
  onSuccess: () => void;
}

export default function SubmitProgressModal({
  isOpen,
  onClose,
  reportId,
  onSuccess,
}: SubmitProgressModalProps) {
  const [status, setStatus] = useState<"pending" | "completed">("completed");
  const [proofNote, setProofNote] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File too large (max 5MB)");
        return;
      }
      setProofFile(file);
      setProofPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validation for completed status
    if (status === "completed") {
      if (!proofNote.trim()) {
        setError("Progress note is required when marking as completed");
        setLoading(false);
        return;
      }
      if (!proofFile) {
        setError("Evidence image is required when marking as completed");
        setLoading(false);
        return;
      }
    }

    try {
      if (status === "pending") {
        // Unassign worker - report returns to pending status
        await api.put(`/worker/reports/${reportId}/unassign-self`);
      } else {
        // Submit progress as completed
        const formData = new FormData();
        formData.append("status", "completed");
        formData.append("proofNote", proofNote);
        formData.append("proof", proofFile);

        await api.put(`/worker/reports/${reportId}/progress`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      onClose();
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit progress");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStatus("completed");
    setProofNote("");
    setProofFile(null);
    setProofPreview(null);
    setError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const isCompletedSelected = status === "completed";

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-2xl p-5 lg:p-8">
      <form onSubmit={handleSubmit}>
        <h4 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white/90">
          Update Task Status
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Mark as completed with evidence, or release the task back to pending
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-5">
          {/* Status Selection */}
          <div>
            <Label>Action <span className="text-error-500">*</span></Label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "pending" | "completed")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              required
            >
              <option value="completed">Complete Task (Submit Evidence)</option>
              <option value="pending">Release Task (Back to Pending)</option>
            </select>
            <p className="text-xs text-gray-400 mt-1">
              {status === "completed" 
                ? "You must provide a progress note and evidence image" 
                : "This will release the task back to available reports"}
            </p>
          </div>

          {/* Proof Note - Required for completed */}
          <div>
            <Label>
              Progress Note 
              {isCompletedSelected && <span className="text-error-500"> *</span>}
            </Label>
            <textarea
              rows={3}
              placeholder="Describe what has been done..."
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              required={isCompletedSelected}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {/* Proof Image - Required for completed */}
          <div>
            <Label>
              Evidence Image 
              {isCompletedSelected && <span className="text-error-500"> *</span>}
            </Label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required={isCompletedSelected}
              className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gray-700 dark:file:bg-gray-700 dark:file:text-gray-200"
            />
            {proofPreview && (
              <div className="mt-3">
                <img src={proofPreview} alt="Preview" className="h-32 rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setProofFile(null);
                    setProofPreview(null);
                  }}
                  className="mt-1 text-xs text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-8">
          <Button size="sm" variant="outline" onClick={handleClose} type="button">
            Cancel
          </Button>
          <Button size="sm" type="submit" disabled={loading}>
            {loading 
              ? (status === "pending" ? "Releasing..." : "Submitting...") 
              : (status === "pending" ? "Release Task" : "Complete Task")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}