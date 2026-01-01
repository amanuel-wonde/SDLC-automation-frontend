import React from "react";
import { Button } from "./ui/Button";

interface ProjectCardProps {
  id: string;
  name: string;
  description?: string;
  role?: string; // e.g., OWNER, MEMBER
  onOpen?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  name,
  description,
  role,
  onOpen,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md  ">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold tracking-tight text-gray-900 ">
            {name}
          </h3>
          <div className="flex items-center gap-2">
            {role && (
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700  ">
                {role}
              </span>
            )}
          </div>
        </div>
        <p className="text-sm text-gray-500  h-10 line-clamp-2">
          {description || "No description provided."}
        </p>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
        <Button
          variant="outline"
          className="w-full text-black cursor-pointer"
          onClick={onOpen}
        >
          Open Project
        </Button>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="flex-1 text-sm h-8"
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            variant="secondary"
            className="flex-1 text-sm h-8 text-red-600 hover:text-red-700"
            onClick={onDelete}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};
