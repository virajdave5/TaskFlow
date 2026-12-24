
import { useState } from "react";
import type { Task, TaskPriority } from "../types/task";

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
  const [description, setDescription] = useState(initialTask?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "Medium"
  );
  const [reminder, setReminder] = useState(initialTask?.reminder ?? "");
  const [deadline, setDeadline] = useState(initialTask?.deadline ?? "");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    onSave(
      title.trim(),
      description.trim(),
      priority,
      reminder || null,
      deadline || null
    );
  }

  const inputStyles =
    "mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-gray-400";

  const labelStyles =
    "block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {initialTask ? "Edit task" : "Create task"}
        </h2>

        <label className={`${labelStyles} mt-6`}>
          Task title
        </label>

        <input
          autoFocus
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs to be done?"
          className={inputStyles}
        />

        <label className={`${labelStyles} mt-5`}>
          Description
        </label>

        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add task details..."
          rows={3}
          className={`${inputStyles} resize-none`}
        />

        <label className={`${labelStyles} mt-5`}>
          Priority
        </label>

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value as TaskPriority)}
          className={inputStyles}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelStyles}>
              Reminder
            </label>
            <input
              type="datetime-local"
              value={reminder}
              onChange={(event) => setReminder(event.target.value)}
              className={`${inputStyles} px-3`}
            />
          </div>

          <div>
            <label className={labelStyles}>
              Deadline
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              className={`${inputStyles} px-3`}
            />
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
          >
            Save task
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
