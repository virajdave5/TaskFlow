
import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CheckSquare,
  List,
  FolderKanban,
  Search,
  Plus,
} from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { Task } from "../types/task";
import TaskSection from "../components/task-section";
import FilterMenu from "../components/filter-menu";
import RowMenu, { dotColor } from "../components/row-menu";
import ListForm from "../components/list-form";
import ProjectForm from "../components/ProjectForm";

type TaskViewType = "All" | "Today" | "Calendar" | "Deadline";

interface TaskViewsProps {
  view: TaskViewType;
  onCreateOpen: (
    parent?: {
      listId?: string | null;
      projectId?: string | null;
      tab?: "list" | "project";
    },
    initialDeadline?: string | null
  ) => void;
}

function TaskViews({ view, onCreateOpen }: TaskViewsProps) {
  const {
    tasks,
    lists,
    projects,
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

  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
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

  function removeList(listId: string) {
    const list = lists.find((item) => item.id === listId);

    if (
      list &&
      window.confirm(`Delete list "${list.name}"? Its tasks will be kept.`)
    ) {
      void deleteList(listId);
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

      <FilterMenu
        groups={[
          { label: "Priority", value: priorityFilter, onChange: setPriorityFilter, options: ["Any priority", "High", "Medium", "Low", "No Priority"] },
          { label: "Status", value: completionFilter, onChange: setCompletionFilter, options: ["All tasks", "Open tasks", "Completed"] },
          { label: "Deadline", value: deadlineFilter, onChange: setDeadlineFilter, options: ["Any deadline", "Overdue", "Upcoming", "No deadline"] },
        ]}
      />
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
      <section className="mt-6 w-full max-w-3xl">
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

              <select aria-label="Month" className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-sm font-semibold dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100" value={calendarMonth.getMonth()} onChange={(event) => setCalendarMonth(new Date(calendarMonth.getFullYear(), Number(event.target.value), 1))}>
                {Array.from({ length: 12 }, (_, m) => <option key={m} value={m}>{new Date(2000, m, 1).toLocaleString("en", { month: "long" })}</option>)}
              </select>
              <select aria-label="Year" className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-sm font-semibold dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100" value={calendarMonth.getFullYear()} onChange={(event) => setCalendarMonth(new Date(Number(event.target.value), calendarMonth.getMonth(), 1))}>
                {[...new Set([calendarMonth.getFullYear(), ...Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - 3 + i)])].sort().map((y) => <option key={y}>{y}</option>)}
              </select>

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
                  className={`flex h-24 flex-col overflow-hidden border-t border-stone-100 p-1 text-left transition hover:bg-indigo-50 dark:border-stone-800 dark:hover:bg-indigo-950/30 ${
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
                    {dayTasks.slice(0, 3).map((task) => (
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

                    {dayTasks.length > 3 && (
                      <span className="block px-1 text-[9px] text-stone-500">
                        +{dayTasks.length - 3} more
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
          <p className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-sm text-stone-500 dark:border-stone-700">
              No tasks on this date.
            </p>
        )}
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
            className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-stone-200 bg-gradient-to-r from-indigo-50 to-white px-4 py-3 text-left shadow-sm transition hover:border-indigo-300 dark:border-stone-800 dark:from-indigo-950/40 dark:to-stone-900"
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

            <span className="ml-auto rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              {individualTasks.filter((task) => task.status === "Todo").length}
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
          <div className="relative">
          <button
            type="button"
            onClick={() =>
              setShowIndependentLists((current) => !current)
            }
            className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-stone-200 bg-gradient-to-r from-indigo-50 to-white px-4 py-3 text-left shadow-sm transition hover:border-indigo-300 dark:border-stone-800 dark:from-indigo-950/40 dark:to-stone-900"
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

            <span className="ml-auto mr-10 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              {lists.length}
            </span>
          </button>
          <button type="button" aria-label="Add List" onClick={() => onCreateOpen({ tab: "list" })} className="absolute right-3 top-3 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-slate-800"><Plus size={18} /></button>
          </div>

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
                  (task) => task.listId === list.id && task.status === "Todo"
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
                        aria-expanded={isExpanded}
                        aria-label={`Show or hide ${list.name}`}
                        className="rounded-lg p-1 hover:bg-indigo-50 dark:hover:bg-slate-800"
                      >
                        {isExpanded ? (
                          <ChevronDown size={19} />
                        ) : (
                          <ChevronRight size={19} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleList(list.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-indigo-50 dark:hover:bg-slate-800"
                      >
                        <span className={`h-3 w-3 shrink-0 rounded-full ${dotColor(list.id)}`} />

                        <span className="truncate text-lg font-semibold text-stone-900 dark:text-stone-100">
                          {list.name}
                        </span>

                        <span className="text-sm text-stone-400">
                          {listTaskCount} tasks
                        </span>
                      </button>

                      <RowMenu name={list.name} onRename={() => setEditingListId(list.id)} onDelete={() => removeList(list.id)} />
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
          <div className="relative">
          <button
            type="button"
            onClick={() => setShowProjects((current) => !current)}
            className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-stone-200 bg-gradient-to-r from-indigo-50 to-white px-4 py-3 text-left shadow-sm transition hover:border-indigo-300 dark:border-stone-800 dark:from-indigo-950/40 dark:to-stone-900"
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

            <span className="ml-auto mr-10 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              {projects.length}
            </span>
          </button>
          <button type="button" aria-label="Add Project" onClick={() => onCreateOpen({ tab: "project" })} className="absolute right-3 top-3 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-slate-800"><Plus size={18} /></button>
          </div>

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
                    task.listId === null &&
                    task.status === "Todo"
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
                        aria-expanded={isExpanded}
                        aria-label={`Show or hide ${project.name}`}
                        className="rounded-lg p-1 hover:bg-indigo-50 dark:hover:bg-slate-800"
                      >
                        {isExpanded ? (
                          <ChevronDown size={19} />
                        ) : (
                          <ChevronRight size={19} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleProject(project.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-indigo-50 dark:hover:bg-slate-800"
                      >
                        <span className={`h-3 w-3 shrink-0 rounded-full ${dotColor(project.id)}`} />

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

                      <RowMenu name={project.name} onRename={() => setEditingProjectId(project.id)} onDelete={() => removeProject(project.id)} />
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
      {editingListId && (
        <ListForm
          initialName={lists.find((l) => l.id === editingListId)?.name}
          onCancel={() => setEditingListId(null)}
          onSave={(name) => {
            const list = lists.find((l) => l.id === editingListId);
            if (list) void updateList({ ...list, name });
            setEditingListId(null);
          }}
        />
      )}

      {editingProjectId && (
        <ProjectForm
          initialProject={projects.find((p) => p.id === editingProjectId)}
          onCancel={() => setEditingProjectId(null)}
          onSave={(name, description) => {
            const project = projects.find((p) => p.id === editingProjectId);
            if (project) void updateProject({ ...project, name, description });
            setEditingProjectId(null);
          }}
        />
      )}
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
        <TaskSection
          taskIds={filteredTasks.map((task) => task.id)}
          showCreateButton={false}
        />
      )}
    </section>
  );
}

export default TaskViews;
