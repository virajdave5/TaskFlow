
import { useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  ChevronLeft,
  Search,
  Plus,
} from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { Task } from "../types/task";
import HomeBoard from "../components/home-board";
import TaskSection from "../components/task-section";
import FilterMenu from "../components/filter-menu";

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
    tasks: allTasks, lists, projects } = useAppData();
  const tasks = allTasks.filter(
    (task) =>
      !lists.some((l) => l.id === task.listId && l.isCompleted) &&
      !projects.some((p) => p.id === task.projectId && p.status === "Done")
  );

  const [today] = useState(() => new Date());
  const [now] = useState(() => Date.now());

  const todayKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;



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

    if (deadlineFilter === "Upcoming") {
      const tomorrow = new Date().setHours(24, 0, 0, 0);
      const later = [task.deadline, task.reminder].some(
        (value) => !!value && new Date(value).getTime() >= tomorrow
      );
      if (!later || task.status === "Completed") return false;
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
          className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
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

  const isFiltering =
    search.trim() !== "" || priorityFilter !== "Any priority" ||
    completionFilter !== "All tasks" || deadlineFilter !== "Any deadline";

  function clearFilters() {
    setSearch("");
    setPriorityFilter("Any priority");
    setCompletionFilter("All tasks");
    setDeadlineFilter("Any deadline");
  }

  // Calendar: when the search or a filter changes, open the first matching day.
  const filterKey = `${search}|${priorityFilter}|${completionFilter}|${deadlineFilter}`;
  const [jumpedKey, setJumpedKey] = useState("|Any priority|All tasks|Any deadline");
  if (view === "Calendar" && jumpedKey !== filterKey) {
    setJumpedKey(filterKey);
    const dates = isFiltering
      ? tasks
          .filter(matchesFilters)
          .flatMap((task) => [task.deadline, task.reminder])
          .filter((value): value is string => !!value)
          .sort((x, y) => new Date(x).getTime() - new Date(y).getTime())
      : [];
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const first =
      dates.find((value) => new Date(value).getTime() >= startOfToday) ??
      dates[dates.length - 1];
    if (first) {
      const date = new Date(first);
      setCalendarSelected(dateKey(first));
      setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  }

  if (isFiltering && view !== "Calendar") {
    const soonest = (task: Task) =>
      Math.min(...[task.deadline, task.reminder].map((v) => (v ? new Date(v).getTime() : Infinity)));
    const matches = tasks.filter(matchesFilters).sort((a, b) => soonest(a) - soonest(b));

    return (
      <section className="space-y-4">
        {filterControls}
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold">{matches.length} found</h3>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setPriorityFilter("Any priority");
              setCompletionFilter("All tasks");
              setDeadlineFilter("Any deadline");
            }}
            className="rounded-full bg-blue-600 px-5 py-2 text-sm font-bold text-white"
          >
            Reset
          </button>
        </div>
        <TaskSection
          key={completionFilter}
          taskIds={matches.map((task) => task.id)}
          openCompleted={completionFilter === "Completed"}
          keepOrder={deadlineFilter === "Upcoming"}
          showCreateButton={false}
        />
      </section>
    );
  }

  if (view === "Calendar") {
    const firstDay = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    );

    const gridStart = new Date(firstDay);
    gridStart.setDate(1 - firstDay.getDay());

    const days = Array.from({ length: Math.ceil((firstDay.getDay() + new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate()) / 7) * 7 }, (_, index) => {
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
      <section className="grid w-full items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-2 lg:row-start-1">{filterControls}</div>

        <div className="lg:col-start-1 lg:row-start-1 lg:row-span-2 rounded-3xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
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
                clearFilters();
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
                  onClick={() => { setCalendarSelected(key); clearFilters(); }}
                  aria-pressed={selected}
                  className={`flex h-[calc((100vh-21rem)/5)] min-h-28 flex-col overflow-hidden border-t border-stone-100 p-1 text-left transition hover:bg-blue-50 dark:border-stone-800 dark:hover:bg-blue-950/30 ${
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
                        ? "bg-blue-600 font-semibold text-white dark:bg-blue-400 dark:text-white"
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
                            : "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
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

        <div className="lg:col-start-2 lg:row-start-2 max-h-[calc(100vh-18rem)] overflow-y-auto">
        <h3 className="mb-3 text-lg font-extrabold text-stone-700 dark:text-stone-300">
          {isFiltering ? "Matching tasks" : <>Tasks on{" "}
          {new Date(`${calendarSelected}T12:00:00`).toLocaleDateString(
            undefined,
            {
              day: "2-digit",
              month: "2-digit",
              year: "2-digit",
            }
          )}</>}
        </h3>

        {isFiltering ? (
          <>
            <button type="button" onClick={clearFilters} className="mb-2 rounded-full bg-blue-600 px-4 py-1.5 text-sm font-bold text-white">Reset</button>
            <TaskSection
              key={completionFilter}
              taskIds={tasks.filter(matchesFilters).map((task) => task.id)}
              openCompleted={completionFilter === "Completed"}
              showCreateButton={false}
            />
          </>
        ) : selectedTasks.length > 0 ? (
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
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Task
            </button>
      </div>
      </section>
    );
  }

  if (view === "All") {
    return (
      <section className="space-y-4">
        {filterControls}
        <HomeBoard filters={{ search, priorityFilter, completionFilter, deadlineFilter }} onCreateOpen={onCreateOpen} />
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
