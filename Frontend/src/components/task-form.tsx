
import { useState } from "react";
import type { Task, TaskPriority } from "../types/task";
import {
  getTaskDateLimits,
  isWithinTaskDateLimits,
  toDateTimeLocal,
} from "../utils/task-date-limits";

interface TaskFormProps {
  initialTask?: Task;
  onSave: (
    title: string,
    description: string,
    priority: TaskPriority,
    reminder: string | null,
    deadline: string | null
  ) => void;
  onCancel: () => void;
}

const priorities: TaskPriority[] = [
  "No Priority",
  "Low",
  "Medium",
  "High",
];

function TaskForm({ initialTask, onSave, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(
    initialTask?.description ?? ""
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "No Priority"
  );
  const [reminder, setReminder] = useState(
    toDateTimeLocal(initialTask?.reminder)
  );
  const [deadline, setDeadline] = useState(
    toDateTimeLocal(initialTask?.deadline)
  );
  const [dateError, setDateError] = useState("");

  const dateLimits = getTaskDateLimits();

  const inputStyles =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-950";

  const labelStyles =
    "block text-sm font-semibold text-slate-700 dark:text-slate-200";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    const originalReminder = toDateTimeLocal(initialTask?.reminder);
    const originalDeadline = toDateTimeLocal(initialTask?.deadline);

    const reminderValid =
      !reminder ||
      reminder === originalReminder ||
      isWithinTaskDateLimits(reminder, dateLimits.min, dateLimits.max);

    const deadlineValid =
      !deadline ||
      deadline === originalDeadline ||
      isWithinTaskDateLimits(deadline, dateLimits.min, dateLimits.max);

    if (!reminderValid || !deadlineValid) {
      setDateError("Choose a date from today up to one year ahead.");
      return;
    }

    setDateError("");

    onSave(
      title.trim(),
      description.trim(),
      priority,
      reminder || null,
      deadline || null
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7 dark:border-slate-700 dark:bg-slate-950"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {initialTask ? "Edit task" : "Create task"}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Organize your work and keep moving forward.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close task form"
            className="rounded-lg px-3 py-2 text-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            ×
          </button>
        </div>

        <div className="mt-6">
          <label className={labelStyles}>Task title</label>
          <input
            autoFocus
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            className={inputStyles}
          />
        </div>

        <div className="mt-5">
          <label className={labelStyles}>Description</label>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add task details..."
            rows={3}
            className={`${inputStyles} resize-y`}
          />
        </div>

        <div className="mt-5">
          <label className={labelStyles}>Priority</label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {priorities.map((item) => {
              const selected = priority === item;

              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPriority(item)}
                  className={`rounded-xl border px-2 py-3 text-sm font-medium transition ${
                    selected
                      ? "border-indigo-700 bg-indigo-700 text-white shadow-sm dark:border-indigo-400 dark:bg-indigo-400 dark:text-slate-950"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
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
              className={`${inputStyles} px-3`}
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
              className={`${inputStyles} px-3`}
            />
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Select dates from today up to one year ahead.
        </p>

        {dateError && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-600">
            {dateError}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-indigo-400 dark:text-slate-950 dark:hover:bg-indigo-300"
          >
            {initialTask ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
