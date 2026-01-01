"use client";

import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Button } from "./ui/Button";

interface KnowledgeBaseProps {
  projectId: string;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ projectId }) => {
  const [content, setContent] = useState("");
  const [contextId, setContextId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchContext();
  }, [projectId]);

  const fetchContext = async () => {
    try {
      const data = await api.get(`/ai/context/PROJECT/${projectId}`);
      if (data) {
        setContent(data.content);
        setContextId(data.id);
      }
    } catch (error) {
      console.error("Failed to fetch context", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const result = await api.post("/ai/context", {
        sourceId: projectId,
        sourceType: "PROJECT",
        content,
      });
      setContextId(result.id);
      setMessage({
        type: "success",
        text: "Knowledge base updated successfully!",
      });
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to save context",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !contextId ||
      !confirm("Are you sure you want to clear the knowledge base?")
    )
      return;

    setIsSaving(true);
    try {
      await api.delete(`/ai/context/${contextId}`);
      setContent("");
      setContextId(null);
      setMessage({ type: "success", text: "Knowledge base cleared." });
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to clear context",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div>Loading knowledge base...</div>;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">
          Project Knowledge Base
        </h2>
        <p className="text-sm text-gray-500">
          Provide text context that the AI will use to understand this project.
          You can include rules, documentation, or project-specific
          instructions.
        </p>
      </div>

      <textarea
        className="w-full min-h-75 p-4 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y text-sm"
        placeholder="Enter project context here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isSaving}
      />

      {message && (
        <div
          className={`mt-4 p-3 rounded-md text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mt-6 flex justify-between items-center">
        <Button
          variant="secondary"
          className="text-red-600 hover:text-red-700"
          onClick={handleDelete}
          disabled={!contextId || isSaving}
        >
          Clear Context
        </Button>
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Knowledge Base
        </Button>
      </div>
    </div>
  );
};
