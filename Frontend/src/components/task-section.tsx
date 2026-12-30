
import { useState } from "react";
import { createPortal } from "react-dom";
import { Plus, Trash2, X, Check, Flag, ChevronDown } from "lucide-react";

import type { Task, TaskPriority } from "../types/task";
import { celebrate } from "../utils/celebrate";
import DateTimePicker from "./date-time-picker";
import { useAppData } from "../services/app-data-hooks";
import {
  getTaskDateLimits,
  isWithinTaskDateLimits,
  toDateTimeLocal,
} from "../utils/task-date-limits";

interface TaskSectionProps {
  quickAdd?: boolean;
  openCompleted?: boolean;
  keepOrder?: boolean;
  listId?: string | null;
  projectId?: string | null;
  taskIds?: string[];
  onCreateOpen?: (
    parent?: { listId?: string | null; projectId?: string | null },
    initialDeadline?: string | null
  ) => void;
  priorityFilter?: string;
  completionFilter?: string;
  deadlineFilter?: string;
  search?: string;
  showCreateButton?: boolean;
}

function TaskSection({
  quickAdd,
  openCompleted,
  keepOrder,
  listId = null,
  projectId = null,
  taskIds,
  onCreateOpen,
  priorityFilter = "Any priority",
  completionFilter = "All tasks",
  deadlineFilter = "Any deadline",
  search = "",
  showCreateButton = true,
}: TaskSectionProps) {
  const { tasks, addTask, updateTask, deleteTask } = useAppData();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("No Priority");
  const [reminder, setReminder] = useState("");
  const [deadline, setDeadline] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [confirmAll, setConfirmAll] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [showPriority, setShowPriority] = useState(false);
  const [showCompleted, setShowCompleted] = useState(!!openCompleted);
  const [dateError, setDateError] = useState("");
  const [now] = useState(() => Date.now());

  const dateLimits = getTaskDateLimits();

  const sectionTasks = tasks.filter((task) => {
    // Explicit IDs (Calendar) can include list and project tasks.
    if (taskIds) return taskIds.includes(task.id);

    if (projectId) {
      return task.projectId === projectId && task.listId === null;
    }

    return task.listId === listId && task.projectId === null;
  });

  const filteredTasks = sectionTasks.filter((task) => {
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

    if (completionFilter === "Open tasks" && task.status !== "Todo") {
      return false;
    }

    if (
      completionFilter === "Completed" &&
      task.status !== "Completed"
    ) {
      return false;
    }

    const overdue =
      task.status === "Todo" &&
      !!task.deadline &&
      new Date(task.deadline).getTime() < now;

    if (deadlineFilter === "Overdue" && !overdue) return false;

    if (
      deadlineFilter === "Upcoming" &&
      (!task.deadline || overdue || task.status === "Completed")
    ) {
      return false;
    }

    if (deadlineFilter === "No deadline" && task.deadline) {
      return false;
    }

    return true;
  });

  // High priority first, then the earliest deadline.
  const rank = { High: 0, Medium: 1, Low: 2, "No Priority": 3 };
  const time = (task: Task) =>
    task.deadline ? new Date(task.deadline).getTime() : Number.MAX_SAFE_INTEGER;
  if (keepOrder && taskIds) {
    filteredTasks.sort((a, b) => taskIds.indexOf(a.id) - taskIds.indexOf(b.id));
  } else filteredTasks.sort(
    (a, b) => rank[a.priority] - rank[b.priority] || time(a) - time(b)
  );

  const todoTasks = filteredTasks.filter(
    (task) => task.status === "Todo"
  );

  const completedTasks = filteredTasks.filter(
    (task) => task.status === "Completed"
  );

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-blue-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-blue-400";

  const labelStyles =
    "mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300";

  function openCreateForm() {
    if (onCreateOpen) {
      onCreateOpen({ listId, projectId });
      return;
    }

    setEditingTask(null);
    setTitle("");
    setDescription("");
    setPriority("No Priority");
    setReminder("");
    setDeadline("");
    setDateError("");
    setShowPriority(false);
    setIsFormOpen(true);
  }

  function addQuickTask() {
    const title = quickTitle.trim();
    if (!title) return;
    const stamp = new Date().toISOString();
    setQuickTitle("");
    void addTask({
      id: crypto.randomUUID(), projectId: projectId ?? null, listId: listId ?? null, title, description: "",
      priority: "No Priority", status: "Todo", reminder: null, deadline: null, completedAt: null,
      createdAt: stamp, updatedAt: stamp,
    });
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setReminder(toDateTimeLocal(task.reminder));
    setDeadline(toDateTimeLocal(task.deadline));
    setDateError("");
    setShowPriority(false);
    setIsFormOpen(true);
  }

  function saveTask() {
    if (!title.trim()) return;

    const initialReminder = editingTask
      ? toDateTimeLocal(editingTask.reminder)
      : "";

    const initialDeadline = editingTask
      ? toDateTimeLocal(editingTask.deadline)
      : "";

    const reminderValid =
      !reminder ||
      reminder === initialReminder ||
      isWithinTaskDateLimits(reminder, dateLimits.min, dateLimits.max);

    const deadlineValid =
      !deadline ||
      deadline === initialDeadline ||
      isWithinTaskDateLimits(deadline, dateLimits.min, dateLimits.max);

    if (!reminderValid || !deadlineValid) {
      setDateError("Choose a date from today up to one year ahead.");
      return;
    }

    const timestamp = new Date().toISOString();

    if (editingTask) {
      updateTask({
        ...editingTask,
        title: title.trim(),
        description: description.trim(),
        priority,
        reminder: reminder || null,
        deadline: deadline || null,
        updatedAt: timestamp,
      });
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        projectId,
        listId,
        title: title.trim(),
        description: description.trim(),
        priority,
        status: "Todo",
        reminder: reminder || null,
        deadline: deadline || null,
        completedAt: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      addTask(newTask);
    }

    setIsFormOpen(false);
    setEditingTask(null);
  }

  function toggleTask(task: Task) {
    const completed = task.status === "Todo";
    if (completed && completingId !== task.id) {
      setCompletingId(task.id);
      const today = new Date().toDateString();
      const dueToday = (t: Task) => !!t.deadline && new Date(t.deadline).toDateString() === today;
      if (dueToday(task) && !tasks.some((t) => t.id !== task.id && t.status === "Todo" && dueToday(t))) celebrate();
      window.setTimeout(() => {
        completeTask(task, true);
        setCompletingId(null);
      }, 500);
    } else if (!completed) {
      completeTask(task, false);
    }
  }

  function completeTask(task: Task, completed: boolean) {

    updateTask({
      ...task,
      status: completed ? "Completed" : "Todo",
      completedAt: completed ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    });
  }

  function removeTask(task: Task) {
      deleteTask(task.id);
  }

  function renderTask(task: Task) {
    const isCompleted = task.status === "Completed";

    return (
      <div
        key={task.id}
        role="button"
        tabIndex={0}
        onClick={() => openEditForm(task)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openEditForm(task);
          }
        }}
        className="group flex cursor-pointer items-start gap-3 border-b border-stone-200/80 px-2 py-3 transition-colors hover:bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-stone-700 dark:hover:bg-stone-800/60"
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleTask(task);
          }}
          aria-label={
            isCompleted ? "Mark as to-do" : "Mark as completed"
          }
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
            isCompleted || completingId === task.id
              ? "tick-pop border-emerald-600 bg-emerald-600 text-white"
              : task.priority === "High"
              ? "border-2 border-red-500 hover:bg-red-50"
              : task.priority === "Medium"
                ? "border-2 border-amber-500 hover:bg-amber-50"
                : task.priority === "Low"
                  ? "border-2 border-blue-500 hover:bg-blue-50"
                  : "border-stone-400 hover:border-blue-500"
          }`}
        >
          {(isCompleted || completingId === task.id) && <Check size={15} className="tick-draw" />}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-base font-medium ${
              isCompleted
                ? "text-stone-400 line-through"
                : "text-stone-900 dark:text-stone-100"
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
              {task.description}
            </p>
          )}

          <div className="mt-1 flex flex-wrap gap-2 text-xs empty:hidden">
            {task.priority !== "No Priority" && <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              {task.priority}
            </span>}

            {task.deadline && (
              <span
                className={`rounded-lg px-2.5 py-1 ${
                  !isCompleted && new Date(task.deadline).getTime() < now
                    ? "bg-red-50 font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300"
                    : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                }`}
              >
                Deadline: {new Date(task.deadline).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })}
              </span>
            )}

            {task.reminder && (
              <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                Reminder: {new Date(task.reminder).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            removeTask(task);
          }}
          aria-label={`Delete ${task.title}`}
          className="shrink-0 rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
        >
          <Trash2 size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {showCreateButton && (
        quickAdd ? (<input aria-label="Add a task" value={quickTitle} maxLength={200} placeholder="+ Add a task, press Enter." onChange={(event) => setQuickTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") addQuickTask(); }} className="w-full border-b border-stone-200 bg-transparent px-2 py-2 font-semibold outline-none placeholder:text-blue-600 focus:border-blue-500 dark:border-stone-700" />) : (
<button
          type="button"
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-slate-800"
        >
          <Plus size={18} />
          Add Task
        </button>
)
      )}

      <div>
        {todoTasks.map(renderTask)}

        {todoTasks.length === 0 && (
          <p className="py-4 text-sm text-stone-400 dark:text-stone-500">
            All clear! Enjoy your break.
          </p>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="border-t border-stone-200 pt-4 dark:border-stone-700">
          <button
            type="button"
            onClick={() => setShowCompleted((current) => !current)}
            className="text-sm font-medium text-stone-600 hover:text-blue-600 dark:text-stone-400"
          >
            {showCompleted ? "Hide" : "Show"} Completed (
            {completedTasks.length})
          </button>

          {showCompleted && (
          <button
            type="button"
            onClick={() => { setConfirmAll(true); }}
            className="ml-4 rounded-lg px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            Delete all
          </button>
          )}

          {showCompleted && (
            <div className="mt-2">
              {completedTasks.map(renderTask)}
            </div>
          )}
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-stone-700 dark:bg-stone-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
                {editingTask ? "Edit Task" : "Create Task"}
              </h3>

              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelStyles}>Task title</label>
                <input
                  autoFocus
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="What needs to be done?"
                  className={inputStyles}
                />
              </div>

              <div>
                <label className={labelStyles}>Description</label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  placeholder="Add task details"
                  className={`${inputStyles} resize-none`}
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowPriority((current) => !current)}
                  aria-expanded={showPriority}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-600 hover:bg-blue-50 hover:text-blue-700 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  <Flag size={18} />
                  <span className="flex-1">Priority</span>
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">{priority}</span>
                  <ChevronDown size={16} className={showPriority ? "rotate-180" : ""} />
                </button>
                {showPriority && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    ["No Priority", "Low", "Medium", "High"] as TaskPriority[]
                  ).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => { setPriority(item); setShowPriority(false); }}
                      className={`rounded-xl border px-3 py-3 text-sm font-medium ${
                        priority === item
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-300"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                )}
              </div>

              <div>
                <label className={labelStyles}>Reminder</label>
                <DateTimePicker label="reminder" value={reminder || null} onChange={(next) => { setReminder(next ?? ""); setDateError(""); }} />
              </div>

              <div>
                <label className={labelStyles}>Deadline</label>
                <DateTimePicker label="deadline" value={deadline || null} onChange={(next) => { setDeadline(next ?? ""); setDateError(""); }} />
              </div>

              {dateError && (
                <p className="text-sm text-red-600" role="alert">
                  {dateError}
                </p>
              )}
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl border border-stone-200 px-5 py-3 text-sm dark:border-stone-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveTask}
                disabled={!title.trim()}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
              >
                {editingTask ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}
      {confirmAll && createPortal(
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
          <div role="alertdialog" aria-label="Delete all completed tasks" className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-stone-900">
            <h4 className="text-xl font-extrabold">Are you sure?</h4>
            <p className="mt-2 text-stone-500">Your completed tasks will be permanently deleted.</p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" autoFocus onClick={() => setConfirmAll(false)} className="rounded-full border border-stone-300 px-5 py-2 font-bold dark:border-stone-600">Cancel</button>
              <button type="button" onClick={() => { completedTasks.forEach((task) => void deleteTask(task.id)); setConfirmAll(false); }} className="rounded-full bg-red-500 px-5 py-2 font-bold text-white">Delete all</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default TaskSection;
