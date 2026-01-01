"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../lib/api";
import { ProjectCard } from "../../components/ProjectCard";
import { CreateProjectModal } from "../../components/CreateProjectModal";
import { Button } from "../../components/ui/Button";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      fetchProjects();
    }
  }, [user, authLoading, router]);

  const fetchProjects = async () => {
    try {
      const data = await api.get("/projects");
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = (project: any) => {
    if (editingProject) {
      // Update existing project in list
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? project : p))
      );
    } else {
      // Add new project to list
      setProjects((prev) => [project, ...prev]);
    }
    setEditingProject(null);
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      await api.delete(`/projects/${projectId}`);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (error) {
      console.error("Failed to delete project", error);
      alert("Failed to delete project. You might not have permission.");
    }
  };

  const handleEditProject = (project: any) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center ">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 ">
              Dashboard
            </h1>
            <p className="mt-2 text-gray-500 ">
              Manage your projects and collaborations.
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>Create Project</Button>
        </div>

        {projects.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-12 text-center  ">
            <h3 className="mt-2 text-sm font-semibold text-gray-900 ">
              No projects
            </h3>
            <p className="mt-1 text-sm text-gray-500 ">
              Get started by creating a new project.
            </p>
            <div className="mt-6">
              <Button onClick={() => setIsModalOpen(true)}>New Project</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
                role="OWNER" // TODO: Add logic to determine role if backend provides it
                onOpen={() => router.push(`/projects/${project.id}`)}
                onEdit={() => handleEditProject(project)}
                onDelete={() => handleDeleteProject(project.id)}
              />
            ))}
          </div>
        )}

        <CreateProjectModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
          project={editingProject}
        />
      </div>
    </div>
  );
}
