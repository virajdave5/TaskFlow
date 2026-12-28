import { useState } from "react";
import {
  X,
  CheckSquare,
  List,
  FolderKanban,
  AlignLeft,
  CalendarDays,
  Bell,
  Flag,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type { TaskPriority } from "../types/task";

type CreateTab = "task" | "list" | "project";

interface TaskDraft {
  title: string;
  description: string;
  priority: TaskPriority;
  reminder: string | null;
  deadline: string | null;
}

interface CreateModalProps {
  onClose: () => void;
  onCreateTask: (task: TaskDraft) => void;
  onCreateList: (name: string, tasks: TaskDraft[]) => void;
  onCreateProject: (
    name: string,
    description: string,
    tasks: TaskDraft[]
  ) => void;
  initialDeadline?: string | null;
}

const emptyTask = (): TaskDraft => ({
  title: "",
  description: "",
  priority: "No Priority",
  reminder: null,
  deadline: null,
});

function toLocalDateTime(date: Date) {
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 16);
}

function getDateLimits() {
  const now = new Date();
  const maximum = new Date(now);
  maximum.setFullYear(maximum.getFullYear() + 1);

  return {
    min: toLocalDateTime(now),
    max: toLocalDateTime(maximum),
  };
}

interface TaskSettingsProps {
  value: TaskDraft;
  onChange: (next: TaskDraft) => void;
  compact?: boolean;
}

function TaskSettings({
  value,
  onChange,
  compact = false,
}: TaskSettingsProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showPriority, setShowPriority] = useState(false);
  const [datePicker, setDatePicker] = useState<
    "deadline" | "reminder" | null
  >(null);

  const [pickerDate, setPickerDate] = useState(() => new Date());
  const [pickerMonth, setPickerMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const limits = getDateLimits();
  const minPickerDate = new Date(`${limits.min.slice(0, 10)}T00:00:00`);
  const maxPickerDate = new Date(`${limits.max.slice(0, 10)}T23:59:00`);

  const optionStyles =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-indigo-300";

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:border-indigo-400";

  function update(patch: Partial<TaskDraft>) {
    onChange({ ...value, ...patch });
  }

  function openPicker(kind: "deadline" | "reminder") {
    const current = value[kind]
      ? new Date(value[kind] as string)
      : new Date();

    setPickerDate(current);
    setPickerMonth(
      new Date(current.getFullYear(), current.getMonth(), 1)
    );
    setDatePicker(kind);
  }

  const pickerDays = (() => {
    const first = new Date(
      pickerMonth.getFullYear(),
      pickerMonth.getMonth(),
      1
    );

    const start = new Date(first);
    start.setDate(1 - first.getDay());

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  })();

  function commitPicker() {
    if (!datePicker) return;

    const pad = (number: number) => String(number).padStart(2, "0");

    const localValue =
      `${pickerDate.getFullYear()}-` +
      `${pad(pickerDate.getMonth() + 1)}-` +
      `${pad(pickerDate.getDate())}T` +
      `${pad(pickerDate.getHours())}:` +
      `${pad(pickerDate.getMinutes())}`;

    update({ [datePicker]: localValue });
    setDatePicker(null);
  }

  return (
    <div className={compact ? "space-y-1" : "space-y-1.5"}>
      <button
        type="button"
        onClick={() => setShowDetails((current) => !current)}
        className={optionStyles}
      >
        <AlignLeft size={18} />
        <span className="flex-1">Add details</span>
        <ChevronDown
          size={16}
          className={`transition-transform ${
            showDetails ? "rotate-180" : ""
          }`}
        />
      </button>

      {showDetails && (
        <div className="px-3 pb-3">
          <textarea
            value={value.description}
            onChange={(event) =>
              update({ description: event.target.value })
            }
            rows={compact ? 2 : 3}
            placeholder="Add task details..."
            className={`${inputStyles} resize-none`}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => openPicker("deadline")}
        className={optionStyles}
      >
        <CalendarDays size={18} />
        <span className="flex-1">
          {value.deadline
            ? `Deadline: ${new Date(value.deadline).toLocaleString()}`
            : "Add deadline"}
        </span>
        <ChevronDown size={16} />
      </button>

      {value.deadline && (
        <button
          type="button"
          onClick={() => update({ deadline: null })}
          className="ml-12 text-xs font-medium text-stone-500 transition hover:text-red-600"
        >
          Remove deadline
        </button>
      )}

      <button
        type="button"
        onClick={() => openPicker("reminder")}
        className={optionStyles}
      >
        <Bell size={18} />
        <span className="flex-1">
          {value.reminder
            ? `Reminder: ${new Date(value.reminder).toLocaleString()}`
            : "Add reminder"}
        </span>
        <ChevronDown size={16} />
      </button>

      {value.reminder && (
        <button
          type="button"
          onClick={() => update({ reminder: null })}
          className="ml-12 text-xs font-medium text-stone-500 transition hover:text-red-600"
        >
          Remove reminder
        </button>
      )}

      <button
        type="button"
        onClick={() => setShowPriority((current) => !current)}
        className={optionStyles}
      >
        <Flag size={18} />
        <span className="flex-1">Priority</span>
        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
          {value.priority}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${
            showPriority ? "rotate-180" : ""
          }`}
        />
      </button>

      {showPriority && (
        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
          {(
            ["No Priority", "Low", "Medium", "High"] as TaskPriority[]
          ).map((priority) => (
            <button
              key={priority}
              type="button"
              onClick={() => {
                update({ priority });
                setShowPriority(false);
              }}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                value.priority === priority
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-stone-200 bg-white text-stone-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-indigo-500"
              }`}
            >
              {priority}
            </button>
          ))}
        </div>
      )}

      {datePicker && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDatePicker(null);
            }
          }}
        >
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900">
            <div className="bg-indigo-700 px-6 py-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
                Select {datePicker}
              </p>
              <p className="mt-2 text-2xl font-semibold">
                {pickerDate.toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>

            <div className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setPickerMonth(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() - 1,
                          1
                        )
                    )
                  }
                  className="rounded-full p-2 text-stone-600 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="text-sm font-semibold text-stone-900 dark:text-white">
                  {pickerMonth.toLocaleDateString(undefined, {
                    month: "long",
                    year: "numeric",
                  })}
                </span>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setPickerMonth(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() + 1,
                          1
                        )
                    )
                  }
                  className="rounded-full p-2 text-stone-600 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center">
                {["S", "M", "T", "W", "T", "F", "S"].map(
                  (day, index) => (
                    <span
                      key={`${day}-${index}`}
                      className="pb-2 text-xs font-semibold text-stone-400"
                    >
                      {day}
                    </span>
                  )
                )}

                {pickerDays.map((day) => {
                  const isOutsideLimits =
                    day < minPickerDate || day > maxPickerDate;

                  const sameDay =
                    day.toDateString() === pickerDate.toDateString();

                  const inMonth =
                    day.getMonth() === pickerMonth.getMonth();

                  return (
                    <button
                      key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}
                      type="button"
                      disabled={isOutsideLimits || !inMonth}
                      onClick={() =>
                        setPickerDate(
                          (current) =>
                            new Date(
                              day.getFullYear(),
                              day.getMonth(),
                              day.getDate(),
                              current.getHours(),
                              current.getMinutes()
                            )
                        )
                      }
                      className={`mx-auto mb-1 h-9 w-9 rounded-full text-sm font-medium transition ${
                        sameDay
                          ? "bg-indigo-700 text-white shadow-sm"
                          : inMonth
                            ? "text-stone-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-stone-200 dark:hover:bg-stone-800"
                            : "text-stone-300 dark:text-stone-700"
                      } disabled:cursor-not-allowed disabled:opacity-35`}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>

              <label className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs font-semibold text-stone-500 dark:border-stone-800">
                Time
                <input
                  type="time"
                  value={`${String(pickerDate.getHours()).padStart(
                    2,
                    "0"
                  )}:${String(pickerDate.getMinutes()).padStart(
                    2,
                    "0"
                  )}`}
                  onChange={(event) => {
                    const [hours, minutes] = event.target.value
                      .split(":")
                      .map(Number);

                    setPickerDate(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth(),
                          current.getDate(),
                          hours,
                          minutes
                        )
                    );
                  }}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 outline-none focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                />
              </label>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDatePicker(null)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={commitPicker}
                  className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface TaskEntryProps {
  value: TaskDraft;
  onChange: (next: TaskDraft) => void;
  onRemove?: () => void;
  compact?: boolean;
}

function TaskEntry({
  value,
  onChange,
  onRemove,
  compact = false,
}: TaskEntryProps) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="border-b border-stone-100 py-3 last:border-0 dark:border-stone-700">
      <div className="flex items-center gap-2">
        <CheckSquare
          size={17}
          className="shrink-0 text-green-600 dark:text-green-400"
        />

        <input
          value={value.title}
          onChange={(event) =>
            onChange({ ...value, title: event.target.value })
          }
          placeholder="Task name"
          className="min-w-0 flex-1 bg-transparent py-1 text-sm font-medium text-stone-900 outline-none placeholder:text-stone-400 dark:text-white"
        />

        <button
          type="button"
          onClick={() =>
            setShowSettings((current) => !current)
          }
          aria-label="Task options"
          className="rounded-lg p-2 text-stone-400 transition hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-stone-700 dark:hover:text-indigo-300"
        >
          <ChevronDown
            size={16}
            className={`transition-transform ${
              showSettings ? "rotate-180" : ""
            }`}
          />
        </button>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove task"
            className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {showSettings && (
        <div className="pt-2">
          <TaskSettings
            value={value}
            onChange={onChange}
            compact={compact}
          />
        </div>
      )}
    </div>
  );
}

function CreateModal({
  onClose,
  onCreateTask,
  onCreateList,
  onCreateProject,
  initialDeadline,
}: CreateModalProps) {
  const [activeTab, setActiveTab] = useState<CreateTab>("task");

  const [task, setTask] = useState<TaskDraft>(() => ({
    ...emptyTask(),
    deadline: initialDeadline ?? null,
  }));

  const [listName, setListName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [listTasks, setListTasks] = useState<TaskDraft[]>([]);
  const [projectTasks, setProjectTasks] = useState<TaskDraft[]>([]);

  const [newListTask, setNewListTask] = useState<TaskDraft>(emptyTask());
  const [newProjectTask, setNewProjectTask] =
    useState<TaskDraft>(emptyTask());

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:border-indigo-400";

  function addListTask() {
    if (!newListTask.title.trim()) return;

    setListTasks((current) => [
      ...current,
      { ...newListTask, title: newListTask.title.trim() },
    ]);

    setNewListTask(emptyTask());
  }

  function addProjectTask() {
    if (!newProjectTask.title.trim()) return;

    setProjectTasks((current) => [
      ...current,
      { ...newProjectTask, title: newProjectTask.title.trim() },
    ]);

    setNewProjectTask(emptyTask());
  }

  function saveTask() {
    if (!task.title.trim()) return;

    onCreateTask({
      ...task,
      title: task.title.trim(),
      description: task.description.trim(),
    });
  }

  function submitList() {
    if (!listName.trim()) return;

    const pending = newListTask.title.trim()
      ? [
          {
            ...newListTask,
            title: newListTask.title.trim(),
          },
        ]
      : [];

    onCreateList(listName.trim(), [...listTasks, ...pending]);
  }

  function submitProject() {
    if (!projectName.trim()) return;

    const pending = newProjectTask.title.trim()
      ? [
          {
            ...newProjectTask,
            title: newProjectTask.title.trim(),
          },
        ]
      : [];

    onCreateProject(
      projectName.trim(),
      projectDescription.trim(),
      [...projectTasks, ...pending]
    );
  }

  const tabs = [
    { id: "task" as const, label: "Task", icon: CheckSquare },
    { id: "list" as const, label: "List", icon: List },
    { id: "project" as const, label: "Project", icon: FolderKanban },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900">
        <div className="flex items-center justify-between px-6 pb-4 pt-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              TaskFlow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
              Create new
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
          >
            <X size={19} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 px-6">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                activeTab === id
                  ? "bg-indigo-700 text-white shadow-md shadow-indigo-700/15"
                  : "bg-stone-100 text-stone-600 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 dark:hover:text-indigo-300"
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-5">
          {activeTab === "task" && (
            <div className="space-y-4">
              <input
                autoFocus
                value={task.title}
                onChange={(event) =>
                  setTask((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") saveTask();
                }}
                placeholder="What needs to get done?"
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-4 text-xl font-semibold text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400 focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />

              <TaskSettings value={task} onChange={setTask} />
            </div>
          )}

          {activeTab === "list" && (
            <div className="space-y-4">
              <input
                autoFocus
                value={listName}
                onChange={(event) => setListName(event.target.value)}
                placeholder="Enter list name..."
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-4 text-xl font-semibold text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400 focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />

              <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Tasks in this list
                  </p>
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                    {listTasks.length} added
                  </span>
                </div>

                {listTasks.map((item, index) => (
                  <TaskEntry
                    key={index}
                    value={item}
                    onChange={(next) =>
                      setListTasks((current) =>
                        current.map((taskItem, i) =>
                          i === index ? next : taskItem
                        )
                      )
                    }
                    onRemove={() =>
                      setListTasks((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                    compact
                  />
                ))}

                <div className="mt-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 dark:border-stone-600 dark:bg-stone-900">
                  <input
                    value={newListTask.title}
                    onChange={(event) =>
                      setNewListTask((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") addListTask();
                    }}
                    placeholder="Type a task name..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                  />

                  <TaskSettings
                    value={newListTask}
                    onChange={setNewListTask}
                    compact
                  />

                  <button
                    type="button"
                    onClick={addListTask}
                    disabled={!newListTask.title.trim()}
                    className="mt-2 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add task to list
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "project" && (
            <div className="space-y-4">
              <input
                autoFocus
                value={projectName}
                onChange={(event) =>
                  setProjectName(event.target.value)
                }
                placeholder="Enter project name..."
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-4 text-xl font-semibold text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400 focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
              />

              <textarea
                value={projectDescription}
                onChange={(event) =>
                  setProjectDescription(event.target.value)
                }
                rows={2}
                placeholder="Project description (optional)"
                className={`${inputStyles} resize-none`}
              />

              <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Tasks in this project
                  </p>
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                    {projectTasks.length} added
                  </span>
                </div>

                {projectTasks.map((item, index) => (
                  <TaskEntry
                    key={index}
                    value={item}
                    onChange={(next) =>
                      setProjectTasks((current) =>
                        current.map((taskItem, i) =>
                          i === index ? next : taskItem
                        )
                      )
                    }
                    onRemove={() =>
                      setProjectTasks((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                    compact
                  />
                ))}

                <div className="mt-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 dark:border-stone-600 dark:bg-stone-900">
                  <input
                    value={newProjectTask.title}
                    onChange={(event) =>
                      setNewProjectTask((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") addProjectTask();
                    }}
                    placeholder="Type a task name..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-indigo-500 dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                  />

                  <TaskSettings
                    value={newProjectTask}
                    onChange={setNewProjectTask}
                    compact
                  />

                  <button
                    type="button"
                    onClick={addProjectTask}
                    disabled={!newProjectTask.title.trim()}
                    className="mt-2 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add task to project
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50/80 px-6 py-4 dark:border-stone-700 dark:bg-stone-900">
          <p className="text-xs font-medium text-stone-400">
            {activeTab === "task"
              ? "Keep your next action clear."
              : activeTab === "list"
                ? "Organise tasks into one list."
                : "Break your project into tasks."}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={
                activeTab === "task"
                  ? !task.title.trim()
                  : activeTab === "list"
                    ? !listName.trim()
                    : !projectName.trim()
              }
              onClick={() => {
                if (activeTab === "task") saveTask();
                if (activeTab === "list") submitList();
                if (activeTab === "project") submitProject();
              }}
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Create {activeTab}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateModal;