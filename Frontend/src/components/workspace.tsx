
import type { Section } from "../types/navigation";

import ListsPage from "../pages/lists-page";
import ProjectsPage from "../pages/projects-page";
import TaskViews from "../pages/task-views";

interface WorkspaceProps {
  activeSection: Section;
  onCreateOpen: (
    parent?: {
      listId?: string | null;
      projectId?: string | null;
      tab?: "list" | "project";
    },
    initialDeadline?: string | null
  ) => void;
}

function Workspace({
  activeSection,
  onCreateOpen,
}: WorkspaceProps) {
  const descriptions: Record<Section, string> = {
    All: "Everything in your workspace, organized in one place.",
    Today: "Focus on what needs to be done today.",
    Calendar: "Browse and manage your tasks by date.",
    Deadline: "Keep track of your upcoming deadlines.",
    Lists: "Manage your lists and their tasks.",
    Projects: "Organize your work into projects.",
  };

  const sectionTitle = activeSection === "All" ? "Tasks" : activeSection;

  return (
    <main className="min-h-screen min-w-0 flex-1 bg-white px-5 py-7 transition-colors duration-200 dark:bg-stone-950 sm:px-8 sm:py-9 lg:px-12 lg:py-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <header className="mb-8 border-b border-stone-100 pb-6 dark:border-stone-800 sm:mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-stone-950 dark:text-white sm:text-4xl">
            {sectionTitle}
            <span className="text-indigo-600 dark:text-indigo-400">.</span>
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-stone-400 sm:text-base">
            {descriptions[activeSection]}
          </p>
        </header>

        <section className="w-full">
          {activeSection === "Projects" && (
            <ProjectsPage onCreateOpen={onCreateOpen} />
          )}

          {activeSection === "Lists" && (
            <ListsPage onCreateOpen={onCreateOpen} />
          )}

          {(activeSection === "All" ||
            activeSection === "Today" ||
            activeSection === "Calendar" ||
            activeSection === "Deadline") && (
            <TaskViews
              view={activeSection}
              onCreateOpen={onCreateOpen}
            />
          )}
        </section>
      </div>
    </main>
  );
}

export default Workspace;
