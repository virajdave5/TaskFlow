
import { useState } from "react";
import {
  Check,
  Circle,
  CalendarDays,
  Clock3,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CheckSquare,
  List,
  FolderKanban,
  Search,
  SlidersHorizontal,
  Plus,
  Trash2,
} from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { Task } from "../types/task";
import TaskSection from "../components/task-section";

type TaskViewType = "All" | "Today" | "Calendar" | "Deadline";

interface TaskViewsProps {
  view: TaskViewType;
  onCreateOpen: (
    parent?: { listId?: string | null; projectId?: string | null },
    initialDeadline?: string | null
  ) => void;
}

function TaskViews({ view, onCreateOpen }: TaskViewsProps) {
  const {
    tasks,
    lists,
    projects,
    updateTask,
    updateList,
    deleteList,
    updateProject,
    deleteProject,
  } = useAppData();

  const [today] = useState(() => new Date());
  const [now] = useState(() => Date.now());

  const todayKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const [showIndividualTasks, setShowIndividualTasks] = useState(true);
  const [showIndependentLists, setShowIndependentLists] = useState(true);
  const [showProjects, setShowProjects] = useState(true);

  const [expandedLists, setExpandedLists] = useState<
    Record<string, boolean>
  >({});
  const [expandedProjects, setExpandedProjects] = useState<
    Record<string, boolean>
  >({});

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("Any priority");
  const [completionFilter, setCompletionFilter] = useState("All tasks");
  const [deadlineFilter, setDeadlineFilter] = useState("Any deadline");

  const [calendarSelected, setCalendarSelected] = useState(todayKey);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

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
    const timestamp = new Date().toISOString();

    updateTask({
      ...task,
      status: completed ? "Completed" : "Todo",
      completedAt: completed ? timestamp : null,
      updatedAt: timestamp,
    });
  }

  function renameList(listId: string) {
    const list = lists.find((item) => item.id === listId);
    if (!list) return;

    const name = window.prompt("List name", list.name)?.trim();

    if (name) {
      void updateList({
        ...list,
        name,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  function removeList(listId: string) {
    const list = lists.find((item) => item.id === listId);

    if (
      list &&
      window.confirm(`Delete list "${list.name}"? Its tasks will be kept.`)
    ) {
      void deleteList(listId);
    }
  }

  function renameProject(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    const name = window.prompt("Project name", project.name)?.trim();

    if (name) {
      void updateProject({
        ...project,
        name,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  function removeProject(projectId: string) {
    const project = projects.find((item) => item.id === projectId);

    if (
      project &&
      window.confirm(
        `Delete project "${project.name}"? Its tasks will be kept.`
      )
    ) {
      void deleteProject(projectId);
    }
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
      case "No Priority":
        return "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300";
      default:
        return "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300";
    }
  }

  function compareTasks(a: Task, b: Task) {
    const rank: Record<Task["priority"], number> = {
      High: 0,
      Medium: 1,
      Low: 2,
      "No Priority": 3,
    };

    return (
      rank[a.priority] - rank[b.priority] ||
      (a.deadline
        ? new Date(a.deadline).getTime()
        : Infinity) -
        (b.deadline
          ? new Date(b.deadline).getTime()
          : Infinity)
    );
  }

  function matchesFilters(task: Task) {
    const term = search.trim().toLowerCase();

    if (
      term &&
      !task.title.toLowerCase().includes(term) &&
      !task.description.toLowerCase().includes(term)
    ) {
      return false;
    }

    if (
      priorityFilter !== "Any priority" &&
      task.priority !== priorityFilter
    ) {
      return false;
    }

    if (
      completionFilter === "Open tasks" &&
      task.status !== "Todo"
    ) {
      return false;
    }

    if (
      completionFilter === "Completed" &&
      task.status !== "Completed"
    ) {
      return false;
    }

    if (deadlineFilter === "Overdue" && !isOverdue(task)) {
      return false;
    }

    if (
      deadlineFilter === "Upcoming" &&
      (!task.deadline ||
        isOverdue(task) ||
        task.status === "Completed")
    ) {
      return false;
    }

    if (deadlineFilter === "No deadline" && task.deadline) {
      return false;
    }

    return true;
  }

  const filterControls = (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <label className="relative min-w-48 flex-1">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
        />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search title or description"
          className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
        />
      </label>

      <SlidersHorizontal size={15} className="text-stone-400" />

      <select
        aria-label="Priority filter"
        value={priorityFilter}
        onChange={(event) => setPriorityFilter(event.target.value)}
        className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
      >
        <option>Any priority</option>
        <option>High</option>
        <option>Medium</option>
        <option>Low</option>
        <option>No Priority</option>
      </select>

      <select
        aria-label="Completion filter"
        value={completionFilter}
        onChange={(event) => setCompletionFilter(event.target.value)}
        className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
      >
        <option>All tasks</option>
        <option>Open tasks</option>
        <option>Completed</option>
      </select>

      <select
        aria-label="Deadline filter"
        value={deadlineFilter}
        onChange={(event) => setDeadlineFilter(event.target.value)}
        className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
      >
        <option>Any deadline</option>
        <option>Overdue</option>
        <option>Upcoming</option>
        <option>No deadline</option>
      </select>
    </div>
  );

  if (view === "Calendar") {
    const firstDay = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    );

    const gridStart = new Date(firstDay);
    gridStart.setDate(1 - firstDay.getDay());

    const days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return date;
    });

    const selectedTasks = tasks
      .filter(
        (task) =>
          matchesFilters(task) &&
          ((task.deadline &&
            dateKey(task.deadline) === calendarSelected) ||
            (task.reminder &&
              dateKey(task.reminder) === calendarSelected))
      )
      .sort(compareTasks);

    return (
      <section className="mt-8 max-w-3xl">
        {filterControls}

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setCalendarMonth(
                    (current) =>
                      new Date(
                        current.getFullYear(),
                        current.getMonth() - 1,
                        1
                      )
                  )
                }
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <ChevronLeft size={18} />
              </button>

              <input
                aria-label="Choose calendar month and year"
                type="month"
                value={`${calendarMonth.getFullYear()}-${String(
                  calendarMonth.getMonth() + 1
                ).padStart(2, "0")}`}
                onChange={(event) => {
                  const [year, month] = event.target.value
                    .split("-")
                    .map(Number);

                  if (year && month) {
                    setCalendarMonth(new Date(year, month - 1, 1));
                  }
                }}
                className="min-w-40 rounded-lg bg-transparent px-2 py-1 text-center text-base font-semibold text-stone-900 outline-none hover:bg-stone-100 dark:text-stone-100 dark:hover:bg-stone-800"
              />

              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setCalendarMonth(
                    (current) =>
                      new Date(
                        current.getFullYear(),
                        current.getMonth() + 1,
                        1
                      )
                  )
                }
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setCalendarMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1)
                );
                setCalendarSelected(todayKey);
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              Today
            </button>
          </div>

          <div className="grid grid-cols-7 text-center">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <span
                  key={day}
                  className="pb-2 text-xs font-semibold text-stone-400"
                >
                  {day}
                </span>
              )
            )}

            {days.map((date) => {
              const key = `${date.getFullYear()}-${String(
                date.getMonth() + 1
              ).padStart(2, "0")}-${String(date.getDate()).padStart(
                2,
                "0"
              )}`;

              const selected = key === calendarSelected;
              const todayDate = key === todayKey;

              const dayTasks = tasks
                .filter(
                  (task) =>
                    matchesFilters(task) &&
                    ((task.deadline && dateKey(task.deadline) === key) ||
                      (task.reminder && dateKey(task.reminder) === key))
                )
                .sort(compareTasks);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCalendarSelected(key)}
                  aria-pressed={selected}
                  className={`min-h-17 border-t border-stone-100 p-1 text-left transition hover:bg-indigo-50 dark:border-stone-800 dark:hover:bg-indigo-950/30 ${
                    date.getMonth() !== calendarMonth.getMonth()
                      ? "opacity-45"
                      : ""
                  }`}
                >
                  <span
                    className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      todayDate ? "ring-1 ring-emerald-500" : ""
                    } ${
                      selected
                        ? "bg-indigo-600 font-semibold text-white dark:bg-indigo-400 dark:text-white"
                        : "text-stone-700 dark:text-stone-200"
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  <span className="block space-y-0.5">
                    {dayTasks.slice(0, 2).map((task) => (
                      <span
                        key={task.id}
                        title={task.title}
                        className={`block truncate rounded px-1 py-0.5 text-[11px] leading-3 ${
                          task.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 line-through dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                        }`}
                      >
                        {task.title}
                      </span>
                    ))}

                    {dayTasks.length > 2 && (
                      <span className="block px-1 text-[9px] text-stone-500">
                        +{dayTasks.length - 2} more
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <h3 className="mb-3 mt-6 text-sm font-semibold text-stone-700 dark:text-stone-300">
          Tasks on{" "}
          {new Date(`${calendarSelected}T12:00:00`).toLocaleDateString(
            undefined,
            {
              day: "2-digit",
              month: "2-digit",
              year: "2-digit",
            }
          )}
        </h3>

        {selectedTasks.length > 0 ? (
          <TaskSection
            taskIds={selectedTasks.map((task) => task.id)}
            onCreateOpen={onCreateOpen}
            priorityFilter={priorityFilter}
            completionFilter={completionFilter}
            deadlineFilter={deadlineFilter}
            search={search}
            showCreateButton={false}
          />
        ) : (
          <div>
            <p className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-sm text-stone-500 dark:border-stone-700">
              No tasks on this date.
            </p>

            <button
              type="button"
              onClick={() =>
                onCreateOpen({}, `${calendarSelected}T23:59`)
              }
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus size={16} />
              Add Task
            </button>
          </div>
        )}
      </section>
    );
  }

  if (view === "All") {
    const individualTasks = tasks.filter(
      (task) => task.listId === null && task.projectId === null
    );

    return (
      <section className="mt-10 space-y-10">
        {filterControls}

        <div>
          <button
            type="button"
            onClick={() =>
              setShowIndividualTasks((current) => !current)
            }
            className="mb-4 flex items-center gap-3 text-left"
          >
            {showIndividualTasks ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronRight size={20} />
            )}

            <CheckSquare
              size={21}
              className="text-stone-500 dark:text-stone-400"
            />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Tasks
            </h3>

            <span className="text-sm text-stone-400">
              {individualTasks.length}
            </span>
          </button>

          {showIndividualTasks && (
            <div className="ml-8">
              <TaskSection
                listId={null}
                onCreateOpen={onCreateOpen}
                search={search}
                priorityFilter={priorityFilter}
                completionFilter={completionFilter}
                deadlineFilter={deadlineFilter}
              />
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() =>
              setShowIndependentLists((current) => !current)
            }
            className="mb-4 flex items-center gap-3 text-left"
          >
            {showIndependentLists ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronRight size={20} />
            )}

            <List
              size={21}
              className="text-stone-500 dark:text-stone-400"
            />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Lists
            </h3>

            <span className="text-sm text-stone-400">
              {lists.length}
            </span>
          </button>

          {showIndependentLists && (
            <div className="ml-8 space-y-5">
              {lists.length === 0 && (
                <p className="text-base text-stone-400">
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
                    className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleList(list.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        {isExpanded ? (
                          <ChevronDown size={19} />
                        ) : (
                          <ChevronRight size={19} />
                        )}

                        <span className="truncate text-lg font-semibold text-stone-900 dark:text-stone-100">
                          {list.name}
                        </span>

                        <span className="text-sm text-stone-400">
                          {listTaskCount} tasks
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => renameList(list.id)}
                        className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-200"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${list.name}`}
                        onClick={() => removeList(list.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-5 border-t border-stone-100 pt-5 dark:border-stone-800">
                        <TaskSection
                          listId={list.id}
                          onCreateOpen={onCreateOpen}
                          search={search}
                          priorityFilter={priorityFilter}
                          completionFilter={completionFilter}
                          deadlineFilter={deadlineFilter}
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

            <FolderKanban
              size={21}
              className="text-stone-500 dark:text-stone-400"
            />

            <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              Projects
            </h3>

            <span className="text-sm text-stone-400">
              {projects.length}
            </span>
          </button>

          {showProjects && (
            <div className="ml-8 space-y-5">
              {projects.length === 0 && (
                <p className="text-base text-stone-400">
                  No projects yet.
                </p>
              )}

              {projects.map((project) => {
                const projectTasks = tasks.filter(
                  (task) =>
                    task.projectId === project.id &&
                    task.listId === null
                );

                const isExpanded =
                  expandedProjects[project.id] ?? true;

                return (
                  <div
                    key={project.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleProject(project.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        {isExpanded ? (
                          <ChevronDown size={19} />
                        ) : (
                          <ChevronRight size={19} />
                        )}

                        <FolderKanban
                          size={19}
                          className="shrink-0 text-stone-500"
                        />

                        <span className="truncate text-lg font-semibold text-stone-900 dark:text-stone-100">
                          {project.name}
                        </span>

                        <span className="text-sm text-stone-400">
                          {projectTasks.length} tasks
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => renameProject(project.id)}
                        className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-200"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${project.name}`}
                        onClick={() => removeProject(project.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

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
                          search={search}
                          priorityFilter={priorityFilter}
                          completionFilter={completionFilter}
                          deadlineFilter={deadlineFilter}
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

  filteredTasks = filteredTasks.filter(matchesFilters);
  filteredTasks.sort(compareTasks);

  return (
    <section className="mt-10">
      {filterControls}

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
        <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white text-center dark:border-stone-700 dark:bg-stone-900">
          <CalendarDays
            size={32}
            className="mb-4 text-stone-400 dark:text-stone-500"
          />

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
              className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-indigo-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-indigo-500"
            >
              <button
                type="button"
                onClick={() => toggleTask(task)}
                className="mt-1 shrink-0 text-stone-400 transition hover:text-emerald-600 dark:text-stone-500"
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
                    {task.priority === "No Priority"
                      ? task.priority
                      : `${task.priority} priority`}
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
