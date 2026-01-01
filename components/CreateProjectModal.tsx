"use client";

import React, { useState, useEffect } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { api } from "../lib/api";

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (project: any) => void;
  project?: any; // If provided, we are in Edit mode
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  project,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      setName(project.name || "");
      setDescription(project.description || "");
    } else {
      setName("");
      setDescription("");
    }
  }, [project, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      let result;
      if (project) {
        // Edit mode
        result = await api.patch(`/projects/${project.id}`, {
          name,
          description,
        });
      } else {
        // Create mode
        result = await api.post("/projects", { name, description });
      }
      onSuccess(result);
      onClose();
    } catch (err: any) {
      setError(
        err.message || `Failed to ${project ? "update" : "create"} project`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl  border ">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 ">
            {project ? "Edit Project" : "Create New Project"}
          </h2>
          <p className="mt-1 text-sm text-gray-500 ">
            {project
              ? "Update project details."
              : "Start a new collaborative workspace."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Project Name"
            placeholder="My Awesome Project"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
          <Input
            label="Description"
            placeholder="Briefly describe your project..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600  ">
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {project ? "Update Project" : "Create Project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
