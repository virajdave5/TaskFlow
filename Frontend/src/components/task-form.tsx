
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

function TaskForm({
  initialTask,
  onSave,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(
    initialTask?.description ?? ""
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "Medium"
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
    "mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-400";

  const labelStyles =
    "block text-base font-medium text-stone-700 dark:text-stone-300";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-[#faf9f6] p-7 shadow-2xl dark:border-stone-700 dark:bg-stone-900"
      >
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-100">
          {initialTask ? "Edit Task" : "Create Task"}
        </h2>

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
            className={`${inputStyles} resize-none`}
          />
        </div>

        <div className="mt-5">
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

        <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
          Select dates from today up to one year ahead.
        </p>

        {dateError && (
          <p
            role="alert"
            className="mt-3 text-sm font-medium text-red-600 dark:text-red-400"
          >
            {dateError}
          </p>
        )}

        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-stone-200 px-5 py-3 text-base text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-xl bg-stone-900 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            Save Task
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
