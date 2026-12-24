
import { useState } from "react";
import { ArrowLeft, FolderOpen, Pencil, Check } from "lucide-react";

import type { Project } from "../types/project";
import TaskSection from "../components/task-section";

interface ProjectDetailPageProps {
  project: Project;
  onBack: () => void;
  onProjectUpdate: (project: Project) => void;
}

function ProjectDetailPage({
  project,
  onBack,
  onProjectUpdate,
}: ProjectDetailPageProps) {
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [projectName, setProjectName] = useState(project.name);
  const [projectDescription, setProjectDescription] = useState(
    project.description
  );

  function saveProjectDetails() {
    if (!projectName.trim()) return;

    onProjectUpdate({
      ...project,
      name: projectName.trim(),
      description: projectDescription.trim(),
      updatedAt: new Date().toISOString(),
    });

    setIsEditingProject(false);
  }

  return (
    <section className="mt-8">
      <button
        onClick={onBack}
        className="mb-7 flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        {isEditingProject ? (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Project name
              </label>

              <input
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-700 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-gray-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>

              <textarea
                value={projectDescription}
                onChange={(event) =>
                  setProjectDescription(event.target.value)
                }
                rows={3}
                className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-700 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-gray-400"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={saveProjectDetails}
                disabled={!projectName.trim()}
                className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-40 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
              >
                <Check size={16} />
                Save
              </button>

              <button
                onClick={() => {
                  setProjectName(project.name);
                  setProjectDescription(project.description);
                  setIsEditingProject(false);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
                <FolderOpen
                  size={24}
                  className="text-gray-700 dark:text-gray-300"
                />
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                  {project.name}
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {project.description || "No description provided."}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEditingProject(true)}
              title="Edit project details"
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-100"
            >
              <Pencil size={17} />
            </button>
          </div>
        )}
      </div>

      <div className="mb-5 mt-9">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Project Tasks
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage tasks belonging to this project.
        </p>
      </div>

      <TaskSection projectId={project.id} />
    </section>
  );
}

export default ProjectDetailPage;
