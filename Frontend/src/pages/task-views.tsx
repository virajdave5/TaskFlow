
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
  onCreateOpen: () => void;
}

function TaskViews({ view, onCreateOpen }: TaskViewsProps) {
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

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(date.getDate()).padStart(2, "0")}`;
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
    const timestamp = new Date().toISOString();

    updateTask({
      ...task,
      status: completed ? "Completed" : "Todo",
      completedAt: completed ? timestamp : null,
      updatedAt: timestamp,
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

  function priorityClass(priority: Task["priority"]) {
    switch (priority) {
      case "High":
        return "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300";
      case "Medium":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300";
      case "Low":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300";
      default:
        return "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300";
    }
  }

  if (view === "All") {
    const individualTasks = tasks.filter(
      (task) => task.listId === null && task.projectId === null
    );

    return (
      <section className="mt-10 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => setShowIndividualTasks((current) => !current)}
            className="mb-4 flex items-center gap-3 text-left"
          >
            {showIndividualTasks ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronRight size={20} />
            )}

            <CheckSquare size={21} className="text-stone-500 dark:text-stone-400" />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Tasks
            </h3>

            <span className="text-sm text-stone-400 dark:text-stone-500">
              {individualTasks.length}
            </span>
          </button>

          {showIndividualTasks && (
            <div className="ml-8">
              <TaskSection listId={null} onCreateOpen={onCreateOpen} />
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowIndependentLists((current) => !current)}
            className="mb-4 flex items-center gap-3 text-left"
          >
            {showIndependentLists ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronRight size={20} />
            )}

            <List size={21} className="text-stone-500 dark:text-stone-400" />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Lists
            </h3>

            <span className="text-sm text-stone-400 dark:text-stone-500">
              {lists.length}
            </span>
          </button>

          {showIndependentLists && (
            <div className="ml-8 space-y-5">
              {lists.length === 0 && (
                <p className="text-base text-stone-400 dark:text-stone-500">
                  No lists yet.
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
                    className="rounded-2xl border border-stone-200 bg-white p-5 transition-colors duration-200 dark:border-stone-800 dark:bg-stone-900"
                  >
                    <button
                      type="button"
                      onClick={() => toggleList(list.id)}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      {isExpanded ? (
                        <ChevronDown size={19} className="text-stone-500 dark:text-stone-400" />
                      ) : (
                        <ChevronRight size={19} className="text-stone-500 dark:text-stone-400" />
                      )}

                      <span className="text-lg font-semibold text-stone-900 dark:text-stone-100">
                        {list.name}
                      </span>

                      <span className="text-sm text-stone-400 dark:text-stone-500">
                        {listTaskCount} tasks
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-5 border-t border-stone-100 pt-5 dark:border-stone-800">
                        <TaskSection
                          listId={list.id}
                          onCreateOpen={onCreateOpen}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowProjects((current) => !current)}
            className="mb-4 flex items-center gap-3 text-left"
          >
            {showProjects ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronRight size={20} />
            )}

            <FolderKanban size={21} className="text-stone-500 dark:text-stone-400" />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Projects
            </h3>

            <span className="text-sm text-stone-400 dark:text-stone-500">
              {projects.length}
            </span>
          </button>

          {showProjects && (
            <div className="ml-8 space-y-5">
              {projects.length === 0 && (
                <p className="text-base text-stone-400 dark:text-stone-500">
                  No projects yet.
                </p>
              )}

              {projects.map((project) => {
                const projectTasks = tasks.filter(
                  (task) =>
                    task.projectId === project.id && task.listId === null
                );

                const isExpanded = expandedProjects[project.id] ?? true;

                return (
                  <div
                    key={project.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 transition-colors duration-200 dark:border-stone-800 dark:bg-stone-900"
                  >
                    <button
                      type="button"
                      onClick={() => toggleProject(project.id)}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      {isExpanded ? (
                        <ChevronDown size={19} className="text-stone-500 dark:text-stone-400" />
                      ) : (
                        <ChevronRight size={19} className="text-stone-500 dark:text-stone-400" />
                      )}

                      <FolderKanban size={19} className="text-stone-500 dark:text-stone-400" />

                      <span className="text-lg font-semibold text-stone-900 dark:text-stone-100">
                        {project.name}
                      </span>

                      <span className="text-sm text-stone-400 dark:text-stone-500">
                        {projectTasks.length} tasks
                      </span>
                    </button>

                    {project.description && (
                      <p className="ml-10 mt-2 text-base leading-7 text-stone-500 dark:text-stone-400">
                        {project.description}
                      </p>
                    )}

                    {isExpanded && (
                      <div className="ml-10 mt-5">
                        <TaskSection
                          projectId={project.id}
                          onCreateOpen={onCreateOpen}
                        />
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
      (task) => task.deadline !== null && task.status === "Todo"
    );
  }

  filteredTasks.sort((a, b) => {
    if (view === "Deadline") {
      return (
        new Date(a.deadline ?? "").getTime() -
        new Date(b.deadline ?? "").getTime()
      );
    }

    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  return (
    <section className="mt-10">
      <div className="mb-7">
        <h3 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          {view === "Today" ? "Today's Tasks" : "Deadlines"}
        </h3>

        <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
          {view === "Today"
            ? "Tasks scheduled for today and overdue tasks."
            : "Your pending tasks, sorted by deadline."}
        </p>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white text-center transition-colors duration-200 dark:border-stone-700 dark:bg-stone-900">
          <CalendarDays size={32} className="mb-4 text-stone-400 dark:text-stone-500" />

          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            Nothing here yet
          </h4>

          <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
            Tasks with relevant dates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <article
              key={task.id}
              className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition-colors duration-200 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700"
            >
              <button
                type="button"
                onClick={() => toggleTask(task)}
                className="mt-1 shrink-0 text-stone-400 transition hover:text-stone-900 dark:text-stone-500 dark:hover:text-stone-100"
                title="Complete task"
                aria-label={`Complete ${task.title}`}
              >
                {task.status === "Completed" ? (
                  <Check size={21} />
                ) : (
                  <Circle size={21} />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <h4 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                  {task.title}
                </h4>

                {task.description && (
                  <p className="mt-2 text-base leading-7 text-stone-500 dark:text-stone-400">
                    {task.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span
                    className={`rounded-lg px-3 py-1.5 font-medium ${priorityClass(
                      task.priority
                    )}`}
                  >
                    {task.priority} priority
                  </span>

                  {task.deadline && (
                    <span
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                        isOverdue(task)
                          ? "bg-red-50 font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300"
                          : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                      }`}
                    >
                      <Clock3 size={14} />
                      {isOverdue(task) ? "Overdue: " : "Due: "}
                      {new Date(task.deadline).toLocaleString()}
                    </span>
                  )}

                  {task.reminder && (
                    <span className="flex items-center gap-1.5 rounded-lg bg-stone-100 px-3 py-1.5 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                      <CalendarDays size={14} />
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
