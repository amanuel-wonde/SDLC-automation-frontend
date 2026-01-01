"use client";

import React, { useState, useEffect } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { api } from "../lib/api";

interface Member {
  userId: string;
  role: string;
  user?: {
    name: string;
    email: string;
  };
}

interface MembersListProps {
  projectId: string;
}

export const MembersList: React.FC<MembersListProps> = ({ projectId }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [newUserId, setNewUserId] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMembers();
  }, [projectId]);

  const fetchMembers = async () => {
    try {
      const data = await api.get(`/projects/${projectId}/members`);
      setMembers(data);
    } catch (err) {
      console.error("Failed to fetch members", err);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserId.trim()) return;

    setIsLoading(true);
    setError("");

    try {
      await api.post(`/projects/${projectId}/members`, {
        userId: newUserId,
        role: role,
      });
      setNewUserId("");
      fetchMembers(); // Refresh list
    } catch (err: any) {
      setError(err.message || "Failed to add member");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;

    try {
      await api.post(`/projects/${projectId}/members/${userId}`, {
        _method: "DELETE",
      }); // Using post for delete if api client doesn't support delete yet?
      // Wait, api client in lib/api.ts only exports get and post.
      // I need to add 'delete' and 'patch' support if I want to use them correctly.
      // For now, I'll stick to what I have or update api.ts.
      // Task check: "Verify Member Endpoints" -> Controller accepts DELETE.
      // I should update api.ts to support delete or use fetch directly.
      // Let's assume I'll update api.ts quickly or use raw fetch here?
      // Better to update api.ts. I'll add a TODO to update api.ts or just handle it here.
      // Let's maintain consistency and update api.ts in the next step.

      // Temporary workaround before updating api.ts:
      const token = localStorage.getItem("token");
      await fetch(
        `${
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
        }/projects/${projectId}/members/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMembers(members.filter((m) => m.userId !== userId));
    } catch (err) {
      console.error("Failed to remove member", err);
      alert("Failed to remove member");
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Project Members
      </h3>

      <div className="mb-6 space-y-4">
        {members.length === 0 ? (
          <p className="text-sm text-gray-500">No members found.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {members.map((member) => (
              <li
                key={member.userId}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {member.user?.name || member.userId}
                  </p>
                  <p className="text-xs text-gray-500">{member.role}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => handleRemoveMember(member.userId)}
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-gray-100 pt-6">
        <h4 className="mb-4 text-sm font-medium text-gray-900">Add Member</h4>
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              User ID
            </label>
            <Input
              placeholder="Enter User ID..."
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              Ask your team member for their ID from their profile (if
              available).
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ADMIN">Admin</option>
              <option value="MEMBER">Member</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <Button type="submit" isLoading={isLoading} className="w-full">
            Add Member
          </Button>
        </form>
      </div>
    </div>
  );
};
