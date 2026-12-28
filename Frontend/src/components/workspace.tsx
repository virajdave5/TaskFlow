
import type { Section } from "../types/navigation";

import ListsPage from "../pages/lists-page";
import ProjectsPage from "../pages/projects-page";
import TaskViews from "../pages/task-views";

interface WorkspaceProps {
  activeSection: Section;
  onCreateOpen: () => void;
}

function Workspace({
  activeSection,
  onCreateOpen,
}: WorkspaceProps) {
  const descriptions: Record<Section, string> = {
    All: "Everything in your workspace, organized in one place.",
    Today: "Focus on what needs to be done today.",
    Deadline: "Keep track of your upcoming deadlines.",
    Lists: "Manage your lists and their tasks.",
    Projects: "Organize your work into projects.",
  };

  const sectionTitle = activeSection === "All" ? "Tasks" : activeSection;

  return (
    <main className="min-h-screen min-w-0 flex-1 bg-[#faf9f6] px-5 py-8 transition-colors duration-200 dark:bg-stone-950 sm:px-8 sm:py-10 lg:px-12">
      <div className="w-full">
        <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 sm:text-4xl">
              {sectionTitle}
            </h2>

            <p className="mt-3 text-base leading-relaxed text-stone-500 dark:text-stone-400">
              {descriptions[activeSection]}
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateOpen}
            className="rounded-xl bg-stone-900 px-5 py-3 text-base font-medium text-white transition hover:bg-stone-700 active:scale-95 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            + Quick Add
          </button>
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
