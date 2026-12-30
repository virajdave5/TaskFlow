
import { useState, useEffect } from "react";
import {
  Plus,
  UserCircle,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";

import Sidebar from "./components/sidebar";
import Workspace from "./components/workspace";
import CreateModal from "./components/create-modal";

import AuthPage from "./pages/auth-page";

import type { Section } from "./types/navigation";
import type { Task, TaskPriority } from "./types/task";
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

interface TaskDraft {
  title: string;
  description: string;
  priority: TaskPriority;
  reminder: string | null;
  deadline: string | null;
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
    "flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm text-stone-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-stone-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-300";

  return (
    <>
      <div className="fixed right-6 top-5 z-50">
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Account menu"
          aria-expanded={isOpen}
          className="rounded-full border border-stone-200 bg-white p-2 text-stone-700 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-blue-700 dark:hover:bg-blue-950/40"
        >
          <UserCircle size={24} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-3 w-56 rounded-xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900">
            <button
              type="button"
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
              <div className="ml-4 border-l border-stone-200 pl-3 dark:border-stone-700">
                <button
                  type="button"
                  onClick={() => {
                    onThemeChange("light");
                    setIsOpen(false);
                    setShowAppearance(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-blue-50 dark:text-stone-200 dark:hover:bg-blue-950/40"
                >
                  <Sun size={16} />
                  Light
                  {theme === "light" && (
                    <span className="ml-auto text-green-600">✓</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onThemeChange("dark");
                    setIsOpen(false);
                    setShowAppearance(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-blue-50 dark:text-stone-200 dark:hover:bg-blue-950/40"
                >
                  <Moon size={16} />
                  Dark
                  {theme === "dark" && (
                    <span className="ml-auto text-green-600">✓</span>
                  )}
                </button>
              </div>
            )}

            <div className="my-1 border-t border-stone-100 dark:border-stone-800" />

            <button
              type="button"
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
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-700 dark:bg-stone-900">
            <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
              Confirm Logout
            </h3>

            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Are you sure you want to log out of TaskFlow?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirmation(false)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-700 transition-colors hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                No
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 dark:bg-blue-500 dark:hover:bg-blue-400"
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

function AppShell({
  theme,
  setTheme,
  onLogout,
}: {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  onLogout: () => void;
}) {
  const { addTask, addList, addProject, refreshData } = useAppData();

  const [activeSection, setActiveSection] = useState<Section>("All");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [createParent, setCreateParent] = useState<{
    listId?: string | null;
    projectId?: string | null;
    tab?: "list" | "project";
  }>({});

  const [createInitialDeadline, setCreateInitialDeadline] =
    useState<string | null>(null);

  function openCreateModal(
    parent: {
      listId?: string | null;
      projectId?: string | null;
      tab?: "list" | "project";
    } = {},
    initialDeadline: string | null = null
  ) {
    setCreateParent(parent);
    setCreateInitialDeadline(initialDeadline);
    setIsCreateModalOpen(true);
  }

  function createTaskRecord(
    draft: TaskDraft,
    parent: {
      listId?: string | null;
      projectId?: string | null;
    } = {}
  ): Task {
    const now = new Date().toISOString();

    return {
      id: crypto.randomUUID(),
      projectId: parent.projectId ?? null,
      listId: parent.listId ?? null,
      title: draft.title.trim(),
      description: draft.description.trim(),
      priority: draft.priority,
      status: "Todo",
      reminder: draft.reminder
        ? new Date(draft.reminder).toISOString()
        : null,
      deadline: draft.deadline
        ? new Date(draft.deadline).toISOString()
        : null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };
  }

  async function handleCreateTask(
    draft: TaskDraft,
    parent: { listId?: string; projectId?: string }
  ) {
    if (!draft.title.trim()) return;

    await addTask(createTaskRecord(draft, parent));

    setCreateParent({});
    setCreateInitialDeadline(null);
    setIsCreateModalOpen(false);
  }

  async function handleCreateList(
    name: string,
    tasks: TaskDraft[]
  ) {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    const newList: TaskList = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const createdList = await addList(newList);

    for (const draft of tasks) {
      if (!draft.title.trim()) continue;

      await addTask(
        createTaskRecord(draft, {
          listId: createdList.id,
        })
      );
    }

    setIsCreateModalOpen(false);
  }

  async function handleCreateProject(
    name: string,
    description: string,
    tasks: TaskDraft[]
  ) {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const createdProject = await addProject(newProject);

    for (const draft of tasks) {
      if (!draft.title.trim()) continue;

      await addTask(
        createTaskRecord(draft, {
          projectId: createdProject.id,
        })
      );
    }

    setIsCreateModalOpen(false);
  }

  return (
    <div
      className={`flex min-h-screen ${
        theme === "dark"
          ? "dark bg-stone-950 text-stone-100"
          : "bg-white text-stone-900"
      }`}
    >
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onHomeClick={() => {
          setActiveSection("All");
          void refreshData();
        }}
      />

      <Workspace
        activeSection={activeSection}
        onCreateOpen={openCreateModal}
      />

      <AccountMenu
        theme={theme}
        onThemeChange={setTheme}
        onLogout={onLogout}
      />

      {/* Persistent create button */}
      <div className="fixed bottom-5 right-3 z-40 transition-transform hover:scale-110 hover:rotate-90 lg:bottom-6 lg:right-3">
        <button
          type="button"
          onClick={() => openCreateModal()}
          aria-label="Create new"
          aria-expanded={isCreateModalOpen}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-white shadow-lg shadow-blue-900/20 transition-all duration-200 hover:scale-105 hover:bg-blue-600 hover:shadow-xl active:scale-95 dark:bg-blue-500 dark:text-white dark:hover:bg-blue-400"
        >
          {isCreateModalOpen ? <X size={24} /> : <Plus size={26} />}
        </button>
      </div>

      {isCreateModalOpen && (
        <CreateModal
          onClose={() => {
            setCreateParent({});
            setCreateInitialDeadline(null);
            setIsCreateModalOpen(false);
          }}
          onCreateTask={handleCreateTask}
          onCreateList={handleCreateList}
          onCreateProject={handleCreateProject}
          initialDeadline={createInitialDeadline}
          initialTab={createParent.tab}
          initialParent={createParent}
        />
      )}
    </div>
  );
}

function AppContent() {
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
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-stone-950">
        <p className="text-sm text-stone-500 dark:text-stone-400">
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
      <AppShell
        theme={theme}
        setTheme={setTheme}
        onLogout={handleLogout}
      />
    </AppDataProvider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
