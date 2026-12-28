
import { useState } from "react";
import { ArrowLeft, FolderOpen, Pencil, Check, X } from "lucide-react";

import type { Project } from "../types/project";
import TaskSection from "../components/task-section";

interface ProjectDetailPageProps {
  project: Project;
  onBack: () => void;
  onProjectUpdate: (project: Project) => void;
  onCreateOpen?: () => void;
}

function ProjectDetailPage({
  project,
  onBack,
  onProjectUpdate,
  onCreateOpen,
}: ProjectDetailPageProps) {
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [projectName, setProjectName] = useState(project.name);
  const [projectDescription, setProjectDescription] = useState(
    project.description
  );

  function saveProjectDetails() {
    const trimmedName = projectName.trim();

    if (!trimmedName) return;

    onProjectUpdate({
      ...project,
      name: trimmedName,
      description: projectDescription.trim(),
      updatedAt: new Date().toISOString(),
    });

    setIsEditingProject(false);
  }

  function cancelEditing() {
    setProjectName(project.name);
    setProjectDescription(project.description);
    setIsEditingProject(false);
  }

  return (
    <section className="mt-8">
      <button
        onClick={onBack}
        className="mb-7 inline-flex items-center gap-2 text-base font-medium text-stone-500 transition hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft size={18} />
        Back to Projects
      </button>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8 dark:border-stone-800 dark:bg-stone-900">
        {isEditingProject ? (
          <div className="max-w-2xl space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
                Project name
              </label>

              <input
                autoFocus
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") saveProjectDetails();
                  if (event.key === "Escape") cancelEditing();
                }}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-stone-500 dark:focus:ring-stone-800"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
                Description
              </label>

              <textarea
                value={projectDescription}
                onChange={(event) =>
                  setProjectDescription(event.target.value)
                }
                rows={4}
                className="w-full resize-none rounded-xl border border-stone-300 bg-white px-4 py-3 text-base leading-6 text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-stone-500 dark:focus:ring-stone-800"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={saveProjectDetails}
                disabled={!projectName.trim()}
                className="flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
              >
                <Check size={17} />
                Save Changes
              </button>

              <button
                onClick={cancelEditing}
                className="flex items-center gap-2 rounded-xl border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                <X size={17} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-5">
            <div className="flex min-w-0 items-start gap-5">
              <div className="shrink-0 rounded-2xl bg-stone-100 p-4 dark:bg-stone-800">
                <FolderOpen
                  size={27}
                  className="text-stone-700 dark:text-stone-300"
                />
              </div>

              <div className="min-w-0">
                <h2 className="wrap-break-words text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 md:text-3xl">
                  {project.name}
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-stone-500 dark:text-stone-400">
                  {project.description || "No description provided."}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEditingProject(true)}
              title="Edit project details"
              aria-label="Edit project details"
              className="shrink-0 rounded-xl p-3 text-stone-400 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <Pencil size={19} />
            </button>
          </div>
        )}
      </div>

      <div className="mb-6 mt-10">
        <h3 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          Project Tasks
        </h3>

        <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
          Manage tasks belonging to this project.
        </p>
      </div>

      <TaskSection
        projectId={project.id}
        onCreateOpen={onCreateOpen}
      />
    </section>
  );
}

export default ProjectDetailPage;
