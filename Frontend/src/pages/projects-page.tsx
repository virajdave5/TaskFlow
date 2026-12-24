
import { useState } from "react";
import {
  Plus,
  FolderOpen,
  Pencil,
  Trash2,
  ArrowRight,
  X,
} from "lucide-react";

import ProjectDetailPage from "./project-detail-page";
import type { Project } from "../types/project";
import { useAppData } from "../services/app-data-hooks";

function ProjectsPage() {
  const {
    projects,
    addProject,
    updateProject,
    deleteProject,
  } = useAppData();

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function openCreateForm() {
    setEditingProject(null);
    setName("");
    setDescription("");
    setIsFormOpen(true);
  }

  function openEditForm(project: Project) {
    setEditingProject(project);
    setName(project.name);
    setDescription(project.description);
    setIsFormOpen(true);
  }

  function saveProject() {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    if (editingProject) {
      const updatedProject: Project = {
        ...editingProject,
        name: name.trim(),
        description: description.trim(),
        updatedAt: now,
      };

      updateProject(updatedProject);

      if (selectedProject?.id === editingProject.id) {
        setSelectedProject(updatedProject);
      }
    } else {
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        createdAt: now,
        updatedAt: now,
      };

      addProject(newProject);
    }

    setIsFormOpen(false);
    setEditingProject(null);
    setName("");
    setDescription("");
  }

  function handleDeleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    deleteProject(project.id);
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
    <section className="mt-10">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Your Projects
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Organize your work into separate projects.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
        >
          <Plus size={17} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white text-center dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-4 rounded-full bg-gray-100 p-4 dark:bg-gray-800">
            <FolderOpen size={28} className="text-gray-500 dark:text-gray-400" />
          </div>

          <h4 className="font-semibold text-gray-900 dark:text-gray-100">
            No projects yet
          </h4>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Create your first project to get started.
          </p>

          <button
            onClick={openCreateForm}
            className="mt-5 flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
          >
            <Plus size={16} />
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
                  <FolderOpen size={21} className="text-gray-700 dark:text-gray-300" />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditForm(project)}
                    title="Edit project"
                    className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => handleDeleteProject(project)}
                    title="Delete project"
                    className="rounded-md p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:text-gray-500 dark:hover:bg-red-950 dark:hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelectedProject(project)}
                className="block w-full text-left"
              >
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                  {project.name}
                </h4>

                <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500 dark:text-gray-400">
                  {project.description || "No description provided."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    Open project
                  </span>

                  <ArrowRight
                    size={17}
                    className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-gray-900 dark:text-gray-500 dark:group-hover:text-gray-100"
                  />
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {editingProject ? "Edit Project" : "Create Project"}
              </h3>

              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Project name
                </label>

                <input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter project name"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-700 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-600 dark:focus:border-gray-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe your project"
                  rows={4}
                  className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-700 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-600 dark:focus:border-gray-400"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={saveProject}
                disabled={!name.trim()}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
              >
                {editingProject ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProjectsPage;
