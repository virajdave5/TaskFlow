
import { Folder, MoreHorizontal } from "lucide-react";
import type { Project } from "../types/project";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
  onOpen: (project: Project) => void;
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
  onOpen,
}: ProjectCardProps) {
  return (
    <div
      onClick={() => onOpen(project)}
      className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800"
    >
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
          <Folder size={21} className="text-gray-700 dark:text-gray-300" />
        </div>

        <div className="flex gap-2">
          <button
            onClick={(event) => {
              event.stopPropagation();
              onEdit(project);
            }}
            className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-100"
            aria-label="Edit project"
          >
            Edit
          </button>

          <button
            onClick={(event) => {
              event.stopPropagation();
              onDelete(project.id);
            }}
            className="rounded-md p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:text-gray-500 dark:hover:bg-red-950 dark:hover:text-red-400"
            aria-label="Delete project"
          >
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      <h3 className="mt-5 font-semibold text-gray-900 dark:text-gray-100">
        {project.name}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
        {project.description || "No description"}
      </p>
    </div>
  );
}

export default ProjectCard;
