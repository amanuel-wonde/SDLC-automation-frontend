"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "../../../contexts/AuthContext";
import { api } from "../../../lib/api";
import { TaskList } from "../../../components/TaskList";
import { MembersList } from "../../../components/MembersList";
import { ChatInterface } from "../../../components/ChatInterface";
import { KnowledgeBase } from "../../../components/KnowledgeBase";
import { Button } from "../../../components/ui/Button";
import Link from "next/link";

export default function ProjectPage() {
  const params = useParams();
  const id = params?.id as string;
  const { user, isLoading: authLoading } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"tasks" | "members" | "knowledge">(
    "tasks"
  );

  useEffect(() => {
    if (user && id) {
      fetchData();
    }
  }, [user, id]);

  const fetchData = async () => {
    try {
      // Parallel fetch for efficiency
      const [projectData, tasksData] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/tasks`),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (error) {
      console.error("Failed to fetch project data", error);
      // Handle 404/403 - maybe redirect
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center ">
        Loading...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center ">
        <h1 className="text-2xl font-bold">Project not found</h1>
        <Link href="/dashboard" className="mt-4 text-blue-500 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Assuming project contains ownerId. If not, we might need to adjust.
  // We'll also check if the current user is the owner.
  const isOwner = user?.id === project.ownerId;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-gray-500 hover:text-black"
            >
              &larr; Back
            </Link>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 ">
              {project.name}
            </h1>
          </div>
          <p className="mt-2 text-gray-500 ">{project.description}</p>
        </div>

        {isOwner && <Button variant="outline">Settings</Button>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Content (Tasks or Members or Knowledge Base) */}
        <div className="lg:col-span-2">
          {/* Tabs Navigation */}
          <div className="mb-4 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("tasks")}
                className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                  activeTab === "tasks"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`}
              >
                Tasks
              </button>
              {isOwner && (
                <button
                  onClick={() => setActiveTab("members")}
                  className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                    activeTab === "members"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  }`}
                >
                  Members
                </button>
              )}
              <button
                onClick={() => setActiveTab("knowledge")}
                className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                  activeTab === "knowledge"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`}
              >
                Knowledge Base
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === "tasks" && (
            <TaskList projectId={id} initialTasks={tasks} />
          )}
          {activeTab === "members" && <MembersList projectId={id} />}
          {activeTab === "knowledge" && <KnowledgeBase projectId={id} />}
        </div>

        {/* Right Column: AI Chat */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <ChatInterface projectId={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
