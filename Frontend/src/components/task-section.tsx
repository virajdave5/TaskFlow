
import { useState } from "react";
import { Pencil, Trash2, X, Check, Plus } from "lucide-react";

import type { Task, TaskPriority } from "../types/task";
import { useAppData } from "../services/app-data-hooks";
import {
  getTaskDateLimits,
  isWithinTaskDateLimits,
  toDateTimeLocal,
} from "../utils/task-date-limits";

interface TaskSectionProps {
  listId?: string | null;
  projectId?: string | null;
  onCreateOpen?: () => void;
}

function TaskSection({
  listId = null,
  projectId = null,
  onCreateOpen,
}: TaskSectionProps) {
  const { tasks, updateTask, deleteTask } = useAppData();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [reminder, setReminder] = useState("");
  const [deadline, setDeadline] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [dateError, setDateError] = useState("");

  const dateLimits = getTaskDateLimits();

  const sectionTasks = tasks.filter((task) =>
    projectId
      ? task.projectId === projectId && task.listId === null
      : task.listId === listId && task.projectId === null
  );

  const todoTasks = sectionTasks.filter((task) => task.status === "Todo");

  const completedTasks = sectionTasks.filter(
    (task) => task.status === "Completed"
  );

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-400";

  const labelStyles =
    "mb-2 block text-base font-medium text-stone-700 dark:text-stone-300";

  function openEditForm(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setReminder(toDateTimeLocal(task.reminder));
    setDeadline(toDateTimeLocal(task.deadline));
    setDateError("");
    setIsFormOpen(true);
  }

  function saveTask() {
    if (!editingTask || !title.trim()) return;

    const initialReminder = toDateTimeLocal(editingTask.reminder);
    const initialDeadline = toDateTimeLocal(editingTask.deadline);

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

    setDateError("");

    updateTask({
      ...editingTask,
      title: title.trim(),
      description: description.trim(),
      priority,
      reminder: reminder ? new Date(reminder).toISOString() : null,
      deadline: deadline ? new Date(deadline).toISOString() : null,
      updatedAt: new Date().toISOString(),
    });

    setIsFormOpen(false);
    setEditingTask(null);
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

  function removeTask(task: Task) {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  }

  function renderTask(task: Task) {
    const isCompleted = task.status === "Completed";

    return (
      <div
        key={task.id}
        className="group flex items-start gap-4 rounded-xl border border-stone-200/80 bg-white p-4 transition-all duration-200 hover:border-stone-300 hover:shadow-sm dark:border-stone-700 dark:bg-stone-900 dark:hover:border-stone-600"
      >
        <button
          type="button"
          onClick={() => toggleTask(task)}
          title="Toggle completion"
          aria-label={isCompleted ? "Mark as to-do" : "Mark as completed"}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 ${
            isCompleted
              ? "scale-100 border-emerald-600 bg-emerald-600 text-white"
              : "border-stone-400 text-transparent hover:scale-110 hover:border-emerald-600 dark:border-stone-500"
          }`}
        >
          {isCompleted && <Check size={15} strokeWidth={2.5} />}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-base font-medium leading-relaxed transition-all duration-200 ${
              isCompleted
                ? "text-stone-400 line-through dark:text-stone-500"
                : "text-stone-900 dark:text-stone-100"
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span
              className={`rounded-lg px-2.5 py-1 font-medium ${
                task.priority === "High"
                  ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                  : task.priority === "Medium"
                    ? "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
              }`}
            >
              {task.priority} priority
            </span>

            {task.deadline && (
              <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                Deadline: {new Date(task.deadline).toLocaleString()}
              </span>
            )}

            {task.reminder && (
              <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                Reminder: {new Date(task.reminder).toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-1 opacity-70 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => openEditForm(task)}
            title="Edit task"
            className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => removeTask(task)}
            title="Delete task"
            className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onCreateOpen}
        className="flex items-center gap-2 rounded-xl border border-dashed border-stone-300 px-4 py-3 text-base font-medium text-stone-600 transition-all duration-200 hover:border-stone-500 hover:bg-stone-100/70 hover:text-stone-900 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-100"
      >
        <Plus size={19} />
        Add Task
      </button>

      <div className="space-y-3">
        {todoTasks.map(renderTask)}

        {todoTasks.length === 0 && (
          <p className="py-4 text-base text-stone-400 dark:text-stone-500">
            No pending tasks.
          </p>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="border-t border-stone-200 pt-4 dark:border-stone-700">
          <button
            type="button"
            onClick={() => setShowCompleted((current) => !current)}
            className="flex items-center gap-2 text-base font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          >
            {showCompleted ? "Hide" : "Show"} Completed
            <span className="text-sm text-stone-400 dark:text-stone-500">
              ({completedTasks.length})
            </span>
          </button>

          {showCompleted && (
            <div className="mt-4 space-y-3">
              {completedTasks.map(renderTask)}
            </div>
          )}

          <p className="mt-3 text-sm text-stone-400 dark:text-stone-500">
            Completed tasks are automatically deleted after 30 days.
          </p>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-[#faf9f6] p-7 shadow-2xl dark:border-stone-700 dark:bg-stone-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-2xl font-semibold text-stone-900 dark:text-stone-100">
                Edit Task
              </h3>

              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100"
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
                <label className={labelStyles}>Priority</label>
                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as TaskPriority)
                  }
                  className={inputStyles}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className={labelStyles}>Reminder</label>
                <input
                  type="datetime-local"
                  min={dateLimits.min}
                  max={dateLimits.max}
                  value={reminder}
                  onChange={(event) => {
                    setReminder(event.target.value);
                    setDateError("");
                  }}
                  className={inputStyles}
                />
              </div>

              <div>
                <label className={labelStyles}>Deadline</label>
                <input
                  type="datetime-local"
                  min={dateLimits.min}
                  max={dateLimits.max}
                  value={deadline}
                  onChange={(event) => {
                    setDeadline(event.target.value);
                    setDateError("");
                  }}
                  className={inputStyles}
                />
              </div>

              <p className="text-sm text-stone-500 dark:text-stone-400">
                Select dates from today up to one year ahead.
              </p>

              {dateError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-red-600 dark:text-red-400"
                >
                  {dateError}
                </p>
              )}
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl border border-stone-200 px-5 py-3 text-base text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveTask}
                disabled={!title.trim()}
                className="rounded-xl bg-stone-900 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskSection;
