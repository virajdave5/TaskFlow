
import CompletedGroup from "../components/completed-group";
import { useState } from "react";
import {
  Plus,
  FolderOpen,
  Trash2,
  ArrowRight,
  Pin,
} from "lucide-react";

import { ProjectSummary } from "../components/project-extras";
import CompleteTick from "../components/complete-tick";
import ProjectDetailPage from "./project-detail-page";
import type { Project } from "../types/project";
import { useAppData } from "../services/app-data-hooks";

interface ProjectsPageProps {
  onCreateOpen?: (parent?: { listId?: string | null; projectId?: string | null; tab?: "project" }) => void;
}

function ProjectsPage({ onCreateOpen }: ProjectsPageProps) {
  const {
    projects,
    updateProject,
    deleteProject,
  } = useAppData();

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  function handleDeleteProject(project: Project) {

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
        onCreateOpen={onCreateOpen}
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
          onClick={() => onCreateOpen?.({ tab: "project" })}
          className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-base font-medium text-white transition hover:bg-blue-600 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300"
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
            onClick={() => onCreateOpen?.({ tab: "project" })}
            className="mt-6 flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-base font-medium text-white transition hover:bg-blue-600 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300"
          >
            <Plus size={17} />
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.filter((p) => p.status !== "Done").sort((a, b) => Number(b.isPinned ?? false) - Number(a.isPinned ?? false)).map((project) => (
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
                  <button type="button" aria-label={`${project.isPinned ? "Unpin" : "Pin"} ${project.name}`} onClick={() => updateProject({ ...project, isPinned: !project.isPinned })} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-stone-800">
                    <Pin size={17} fill={project.isPinned ? "currentColor" : "none"} />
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
                  <span className="mr-2 inline-flex align-middle" onClick={(event) => event.stopPropagation()}><CompleteTick projectId={project.id} /></span>
                  {project.name}
                </h3>

                <p className="mt-2 min-h-12 text-base leading-6 text-stone-500 dark:text-stone-400">
                  {project.description || "No description provided."}
                </p>

                <ProjectSummary project={project} />

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4 dark:border-stone-800">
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

      <CompletedGroup kind="project" />
    </section>
  );
}

export default ProjectsPage;
