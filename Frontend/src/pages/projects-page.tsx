
import { useState } from "react";
import {
  Plus,
  FolderOpen,
  Pencil,
  Trash2,
  ArrowRight,
  X,
  Check,
} from "lucide-react";

import ProjectDetailPage from "./project-detail-page";
import type { Project } from "../types/project";
import { useAppData } from "../services/app-data-hooks";

interface ProjectsPageProps {
  onCreateOpen?: () => void;
}

function ProjectsPage({ onCreateOpen }: ProjectsPageProps) {
  const {
    projects,
    updateProject,
    deleteProject,
  } = useAppData();

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function openEditForm(project: Project) {
    setEditingProject(project);
    setName(project.name);
    setDescription(project.description);
  }

  function closeForm() {
    setEditingProject(null);
    setName("");
    setDescription("");
  }

  function saveProject() {
    if (!editingProject || !name.trim()) return;

    updateProject({
      ...editingProject,
      name: name.trim(),
      description: description.trim(),
      updatedAt: new Date().toISOString(),
    });

    closeForm();
  }

  function handleDeleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    deleteProject(project.id);

    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
    }
  }

  if (selectedProject) {
    return (
      <ProjectDetailPage
        project={selectedProject}
        onBack={() => setSelectedProject(null)}
        onProjectUpdate={(updatedProject) => {
          updateProject(updatedProject);
          setSelectedProject(updatedProject);
        }}
      />
    );
  }

  return (
    <section className="mt-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            Your Projects
          </h2>

          <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
            Organize your work into separate projects.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateOpen}
          className="flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-base font-medium text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 text-center dark:border-stone-700 dark:bg-stone-900">
          <div className="mb-5 rounded-2xl bg-stone-100 p-4 dark:bg-stone-800">
            <FolderOpen
              size={30}
              className="text-stone-500 dark:text-stone-400"
            />
          </div>

          <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            No projects yet
          </h3>

          <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
            Create your first project to get started.
          </p>

          <button
            type="button"
            onClick={onCreateOpen}
            className="mt-6 flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-base font-medium text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            <Plus size={17} />
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group rounded-2xl border border-stone-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700"
            >
              <div className="mb-6 flex items-start justify-between">
                <div className="rounded-xl bg-stone-100 p-3 dark:bg-stone-800">
                  <FolderOpen
                    size={23}
                    className="text-stone-700 dark:text-stone-300"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditForm(project)}
                    title="Edit project"
                    aria-label={`Edit ${project.name}`}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDeleteProject(project)}
                    title="Delete project"
                    aria-label={`Delete ${project.name}`}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:text-stone-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelectedProject(project)}
                className="block w-full text-left"
              >
                <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
                  {project.name}
                </h3>

                <p className="mt-2 min-h-12 text-base leading-6 text-stone-500 dark:text-stone-400">
                  {project.description || "No description provided."}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 dark:border-stone-800">
                  <span className="text-sm font-medium text-stone-500 dark:text-stone-400">
                    Open project
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-stone-400 transition group-hover:translate-x-1 group-hover:text-stone-900 dark:text-stone-500 dark:group-hover:text-stone-100"
                  />
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {editingProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-form-title"
            className="w-full max-w-lg rounded-2xl border border-stone-200 bg-stone-50 p-7 shadow-2xl dark:border-stone-700 dark:bg-stone-900"
          >
            <div className="mb-7 flex items-center justify-between">
              <h3
                id="project-form-title"
                className="text-xl font-semibold text-stone-900 dark:text-stone-100"
              >
                Edit Project
              </h3>

              <button
                onClick={closeForm}
                aria-label="Close project form"
                className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-200 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
                  Project name
                </label>

                <input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") saveProject();
                    if (event.key === "Escape") closeForm();
                  }}
                  placeholder="Enter project name"
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-500 dark:focus:ring-stone-800"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe your project"
                  rows={4}
                  className="w-full resize-none rounded-xl border border-stone-300 bg-white px-4 py-3 text-base leading-6 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-500 dark:focus:ring-stone-800"
                />
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={closeForm}
                className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Cancel
              </button>

              <button
                onClick={saveProject}
                disabled={!name.trim()}
                className="flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
              >
                <Check size={16} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProjectsPage;
