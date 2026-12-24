
import type { Section } from "../types/navigation";
import ListsPage from "../pages/lists-page";
import ProjectsPage from "../pages/projects-page";
import TaskViews from "../pages/task-views";

interface WorkspaceProps {
  activeSection: Section;
}

function Workspace({ activeSection }: WorkspaceProps) {
  const descriptions: Record<Section, string> = {
    All: "Everything in your workspace, organized in one place.",
    Today: "Focus on what needs to be done today.",
    Deadline: "Keep track of your upcoming deadlines.",
    Lists: "Manage your independent lists and their tasks.",
    Projects: "Organize your work into projects and lists.",
  };

  return (
    <main className="min-w-0 flex-1 bg-gray-50 p-6 transition-colors duration-200 dark:bg-gray-950 sm:p-10">
      <header>
        <h2 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
          {activeSection}
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {descriptions[activeSection]}
        </p>
      </header>

      {activeSection === "Projects" && <ProjectsPage />}
      {activeSection === "Lists" && <ListsPage />}

      {(activeSection === "All" ||
        activeSection === "Today" ||
        activeSection === "Deadline") && (
        <TaskViews view={activeSection} />
      )}
    </main>
  );
}

export default Workspace;
