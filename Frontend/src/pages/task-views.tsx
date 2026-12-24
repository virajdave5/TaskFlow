
import { useState } from "react";
import {
  Check,
  Circle,
  CalendarDays,
  Clock3,
  ChevronDown,
  ChevronRight,
  CheckSquare,
  List,
  FolderKanban,
} from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { Task } from "../types/task";
import TaskSection from "../components/task-section";

type TaskViewType = "All" | "Today" | "Deadline";

interface TaskViewsProps {
  view: TaskViewType;
}

function TaskViews({ view }: TaskViewsProps) {
  const { tasks, lists, projects, updateTask } = useAppData();

  const [today] = useState(() => new Date());
  const [now] = useState(() => Date.now());

  const [showIndividualTasks, setShowIndividualTasks] = useState(true);
  const [showIndependentLists, setShowIndependentLists] = useState(true);
  const [showProjects, setShowProjects] = useState(true);

  const [expandedLists, setExpandedLists] = useState<Record<string, boolean>>({});
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});

  const todayKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function dateKey(value: string) {
    const date = new Date(value);

    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function isOverdue(task: Task) {
    return (
      task.status === "Todo" &&
      task.deadline !== null &&
      new Date(task.deadline).getTime() < now
    );
  }

  function toggleTask(task: Task) {
    const completed = task.status === "Todo";

    updateTask({
      ...task,
      status: completed ? "Completed" : "Todo",
      completedAt: completed ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    });
  }

  function toggleList(listId: string) {
    setExpandedLists((current) => ({
      ...current,
      [listId]: !(current[listId] ?? true),
    }));
  }

  function toggleProject(projectId: string) {
    setExpandedProjects((current) => ({
      ...current,
      [projectId]: !(current[projectId] ?? true),
    }));
  }

  // ALL VIEW
  if (view === "All") {
    const individualTasks = tasks.filter(
      (task) => task.listId === null && task.projectId === null
    );

    return (
      <section className="mt-10 space-y-8">
        {/* INDIVIDUAL TASKS */}
        <div>
          <button
            onClick={() =>
              setShowIndividualTasks((current) => !current)
            }
            className="mb-3 flex items-center gap-3 text-left"
          >
            {showIndividualTasks ? (
              <ChevronDown size={19} />
            ) : (
              <ChevronRight size={19} />
            )}

            <CheckSquare size={19} className="text-gray-500 dark:text-gray-400" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Individual Tasks
            </h3>

            <span className="text-xs text-gray-400 dark:text-gray-500">
              ({individualTasks.length})
            </span>
          </button>

          {showIndividualTasks && (
            <div className="ml-7">
              <TaskSection listId={null} />
            </div>
          )}
        </div>

        {/* INDEPENDENT LISTS */}
        <div>
          <button
            onClick={() =>
              setShowIndependentLists((current) => !current)
            }
            className="mb-3 flex items-center gap-3 text-left"
          >
            {showIndependentLists ? (
              <ChevronDown size={19} />
            ) : (
              <ChevronRight size={19} />
            )}

            <List size={19} className="text-gray-500 dark:text-gray-400" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Independent Lists
            </h3>

            <span className="text-xs text-gray-400 dark:text-gray-500">
              ({lists.length})
            </span>
          </button>

          {showIndependentLists && (
            <div className="ml-7 space-y-4">
              {lists.length === 0 && (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  No independent lists yet.
                </p>
              )}

              {lists.map((list) => {
                const isExpanded = expandedLists[list.id] ?? true;

                const listTaskCount = tasks.filter(
                  (task) => task.listId === list.id
                ).length;

                return (
                  <div
                    key={list.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition-colors duration-200 dark:border-gray-800 dark:bg-gray-900"
                  >
                    <button
                      onClick={() => toggleList(list.id)}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      {isExpanded ? (
                        <ChevronDown size={17} className="text-gray-500 dark:text-gray-400" />
                      ) : (
                        <ChevronRight size={17} className="text-gray-500 dark:text-gray-400" />
                      )}

                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {list.name}
                      </span>

                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        ({listTaskCount} tasks)
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                        <TaskSection listId={list.id} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PROJECTS */}
        <div>
          <button
            onClick={() =>
              setShowProjects((current) => !current)
            }
            className="mb-3 flex items-center gap-3 text-left"
          >
            {showProjects ? (
              <ChevronDown size={19} />
            ) : (
              <ChevronRight size={19} />
            )}

            <FolderKanban size={19} className="text-gray-500 dark:text-gray-400" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Projects
            </h3>

            <span className="text-xs text-gray-400 dark:text-gray-500">
              ({projects.length})
            </span>
          </button>

          {showProjects && (
            <div className="ml-7 space-y-4">
              {projects.length === 0 && (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  No projects yet.
                </p>
              )}

              {projects.map((project) => {
                const projectTasks = tasks.filter(
                  (task) => task.projectId === project.id && task.listId === null
                );

                const isExpanded = expandedProjects[project.id] ?? true;

                return (
                  <div
                    key={project.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition-colors duration-200 dark:border-gray-800 dark:bg-gray-900"
                  >
                    <button
                      onClick={() => toggleProject(project.id)}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      {isExpanded ? (
                        <ChevronDown size={17} className="text-gray-500 dark:text-gray-400" />
                      ) : (
                        <ChevronRight size={17} className="text-gray-500 dark:text-gray-400" />
                      )}

                      <FolderKanban
                        size={17}
                        className="text-gray-500 dark:text-gray-400"
                      />

                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {project.name}
                      </span>

                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        ({projectTasks.length} tasks)
                      </span>
                    </button>

                    {project.description && (
                      <p className="ml-8 mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {project.description}
                      </p>
                    )}

                    {isExpanded && (
                      <div className="ml-8 mt-4">
                        <TaskSection projectId={project.id} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // TODAY AND DEADLINE VIEWS
  let filteredTasks = [...tasks];

  if (view === "Today") {
    filteredTasks = tasks.filter(
      (task) =>
        task.status === "Todo" &&
        ((task.reminder && dateKey(task.reminder) === todayKey) ||
          (task.deadline && dateKey(task.deadline) === todayKey) ||
          isOverdue(task))
    );
  }

  if (view === "Deadline") {
    filteredTasks = tasks.filter(
      (task) =>
        task.deadline !== null && task.status === "Todo"
    );
  }

  filteredTasks.sort((a, b) => {
    if (view === "Deadline") {
      return (
        new Date(a.deadline ?? "").getTime() -
        new Date(b.deadline ?? "").getTime()
      );
    }

    return (
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
    );
  });

  return (
    <section className="mt-10">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {view === "Today" ? "Today's Tasks" : "Deadlines"}
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {view === "Today"
            ? "Tasks scheduled for today and overdue tasks."
            : "Your pending tasks, sorted by deadline."}
        </p>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white text-center transition-colors duration-200 dark:border-gray-700 dark:bg-gray-900">
          <CalendarDays size={28} className="mb-3 text-gray-400 dark:text-gray-500" />

          <h4 className="font-medium text-gray-900 dark:text-gray-100">
            Nothing here yet
          </h4>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Tasks with relevant dates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <article
              key={task.id}
              className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-colors duration-200 dark:border-gray-800 dark:bg-gray-900"
            >
              <button
                onClick={() => toggleTask(task)}
                className="mt-0.5 text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-gray-100"
                title="Complete task"
              >
                {task.status === "Completed" ? (
                  <Check size={19} />
                ) : (
                  <Circle size={19} />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {task.title}
                </h4>

                {task.description && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {task.description}
                  </p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {task.priority} priority
                  </span>

                  {task.deadline && (
                    <span
                      className={`flex items-center gap-1 rounded-md px-2 py-1 ${
                        isOverdue(task)
                          ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                      }`}
                    >
                      <Clock3 size={12} />
                      {isOverdue(task) ? "Overdue: " : "Due: "}
                      {new Date(task.deadline).toLocaleString()}
                    </span>
                  )}

                  {task.reminder && (
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      Reminder: {new Date(task.reminder).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default TaskViews;
