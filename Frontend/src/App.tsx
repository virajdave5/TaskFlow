
import { useState, useEffect } from "react";

import {
  Plus,
  CheckSquare,
  List,
  FolderKanban,
  X,
  UserCircle,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
} from "lucide-react";

import Sidebar from "./components/sidebar";
import Workspace from "./components/workspace";
import TaskForm from "./components/task-form";
import ListForm from "./components/list-form";
import ProjectForm from "./components/ProjectForm";

import AuthPage from "./pages/auth-page";

import type { Section } from "./types/navigation";
import type { TaskPriority } from "./types/task";
import type { TaskList } from "./types/tasklist";
import type { Project } from "./types/project";

import { AppDataProvider } from "./services/app-data-provider";
import { useAppData } from "./services/app-data-hooks";

import {
  getCurrentUser,
  logout,
} from "./services/auth-service";

import { getToken } from "./api";
import type { AuthUser } from "./services/auth-service";

type Theme = "light" | "dark";

function GlobalCreateButton() {
  const { addTask, addList, addProject } = useAppData();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<
    "task" | "list" | "project" | null
  >(null);

  function closeForm() {
    setActiveForm(null);
    setIsMenuOpen(false);
  }

  function handleCreateTask(
    title: string,
    description: string,
    priority: TaskPriority,
    reminder: string | null,
    deadline: string | null
  ) {
    const now = new Date().toISOString();

    const newTask = {
      id: crypto.randomUUID(),
      projectId: null,
      listId: null,
      title: title.trim(),
      description: description.trim(),
      priority,
      status: "Todo" as const,
      reminder,
      deadline,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    addTask(newTask);
    closeForm();
  }

  function handleCreateList(name: string) {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    const newList: TaskList = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: now,
      updatedAt: now,
    };

    addList(newList);
    closeForm();
  }

  function handleCreateProject(name: string, description: string) {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      createdAt: now,
      updatedAt: now,
    };

    addProject(newProject);
    closeForm();
  }

  const menuItemStyles =
    "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800";

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-label={isMenuOpen ? "Close create menu" : "Create new"}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg transition hover:scale-105 hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          {isMenuOpen ? <X size={24} /> : <Plus size={26} />}
        </button>

        {isMenuOpen && (
          <div className="absolute bottom-16 right-0 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <button
              onClick={() => {
                setActiveForm("task");
                setIsMenuOpen(false);
              }}
              className={menuItemStyles}
            >
              <CheckSquare size={18} />
              New Individual Task
            </button>

            <button
              onClick={() => {
                setActiveForm("list");
                setIsMenuOpen(false);
              }}
              className={menuItemStyles}
            >
              <List size={18} />
              New Independent List
            </button>

            <button
              onClick={() => {
                setActiveForm("project");
                setIsMenuOpen(false);
              }}
              className={menuItemStyles}
            >
              <FolderKanban size={18} />
              New Project
            </button>
          </div>
        )}
      </div>

      {activeForm === "task" && (
        <TaskForm onSave={handleCreateTask} onCancel={closeForm} />
      )}

      {activeForm === "list" && (
        <ListForm onSave={handleCreateList} onCancel={closeForm} />
      )}

      {activeForm === "project" && (
        <ProjectForm onSave={handleCreateProject} onCancel={closeForm} />
      )}
    </>
  );
}

function AccountMenu({
  theme,
  onThemeChange,
  onLogout,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onLogout: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAppearance, setShowAppearance] = useState(false);
  const [showLogoutConfirmation, setShowLogoutConfirmation] =
    useState(false);

  const menuItemStyles =
    "flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800";

  return (
    <>
      <div className="fixed right-6 top-5 z-50">
        <button
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Account menu"
          className="rounded-full border border-gray-200 bg-white p-2 text-gray-700 shadow-sm transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <UserCircle size={24} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-3 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <button
              onClick={() =>
                setShowAppearance((current) => !current)
              }
              className={menuItemStyles}
            >
              <span className="flex items-center gap-3">
                {theme === "light" ? (
                  <Sun size={18} />
                ) : (
                  <Moon size={18} />
                )}
                Appearance
              </span>

              <ChevronRight
                size={16}
                className={`transition-transform ${
                  showAppearance ? "rotate-90" : ""
                }`}
              />
            </button>

            {showAppearance && (
              <div className="ml-4 border-l border-gray-200 pl-3 dark:border-gray-700">
                <button
                  onClick={() => {
                    onThemeChange("light");
                    setIsOpen(false);
                    setShowAppearance(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <Sun size={16} />
                  Light
                  {theme === "light" && " ✓"}
                </button>

                <button
                  onClick={() => {
                    onThemeChange("dark");
                    setIsOpen(false);
                    setShowAppearance(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <Moon size={16} />
                  Dark
                  {theme === "dark" && " ✓"}
                </button>
              </div>
            )}

            <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

            <button
              onClick={() => {
                setIsOpen(false);
                setShowLogoutConfirmation(true);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </div>

      {showLogoutConfirmation && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Confirm Logout
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Are you sure you want to log out of TaskFlow?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirmation(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                No
              </button>

              <button
                onClick={onLogout}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white transition-colors hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AppContent() {
  const [activeSection, setActiveSection] = useState<Section>("All");
  const [theme, setTheme] = useState<Theme>("light");

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
  }, [theme]);

  useEffect(() => {
    async function checkAuthentication() {
      if (!getToken()) {
        setIsCheckingAuth(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch {
        logout();
        setUser(null);
      } finally {
        setIsCheckingAuth(false);
      }
    }

    checkAuthentication();
  }, []);

  function handleLogout() {
    logout();
    setUser(null);
  }

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading TaskFlow...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  return (
    <AppDataProvider>
      <div
        className={`flex min-h-screen ${
          theme === "dark"
            ? "dark bg-gray-950 text-gray-100"
            : "bg-gray-50 text-gray-900"
        }`}
      >
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        <Workspace activeSection={activeSection} />

        <AccountMenu
          theme={theme}
          onThemeChange={setTheme}
          onLogout={handleLogout}
        />

        {activeSection !== "Lists" && <GlobalCreateButton />}
      </div>
    </AppDataProvider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
