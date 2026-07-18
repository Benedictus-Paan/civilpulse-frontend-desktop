"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";

interface CreateMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateMemberModal({
  isOpen,
  onSuccess,
  onClose,
}: CreateMemberModalProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    displayName: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setFormData({ username: "", email: "", password: "", displayName: "" });
      setError("");
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    setError("");
    setLoading(true);

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      await api.post("/users/create", {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        displayName: formData.displayName,
        role: "member",
      });
      onClose();
      onSuccess();
      router.refresh(); // Refresh the page to show updated data
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-5 lg:p-8">
      <form onSubmit={handleSubmit}>
        <h4 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white/90">
          Create Member Account
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Member can create reports, comment, and upvote
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <Label>Username *</Label>
            <Input
              type="text"
              name="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label>Email *</Label>
            <Input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label>Display Name (Optional)</Label>
            <Input
              type="text"
              name="displayName"
              placeholder="How they appear publicly"
              value={formData.displayName}
              onChange={handleChange}
            />
          </div>

          <div>
            <Label>Password *</Label>
            <Input
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-8">
          <Button size="sm" variant="outline" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button size="sm" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Member"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}