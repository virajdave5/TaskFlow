
import { useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

import type { Task, TaskPriority } from "../types/task";
import { useAppData } from "../services/app-data-hooks";

interface TaskSectionProps {
  listId?: string | null;
  projectId?: string | null;
}

function TaskSection({ listId = null, projectId = null }: TaskSectionProps) {
  const { tasks, addTask, updateTask, deleteTask } = useAppData();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [reminder, setReminder] = useState("");
  const [deadline, setDeadline] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);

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
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-gray-400";

  const labelStyles =
    "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

  function openCreateForm() {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setReminder("");
    setDeadline("");
    setIsFormOpen(true);
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setReminder(task.reminder ?? "");
    setDeadline(task.deadline ?? "");
    setIsFormOpen(true);
  }

  function saveTask() {
    if (!title.trim()) return;

    const now = new Date().toISOString();

    if (editingTask) {
      updateTask({
        ...editingTask,
        title: title.trim(),
        description: description.trim(),
        priority,
        reminder: reminder || null,
        deadline: deadline || null,
        updatedAt: now,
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
        createdAt: now,
        updatedAt: now,
      };

      addTask(newTask);
    }

    setIsFormOpen(false);
    setEditingTask(null);
  }

  function toggleTask(task: Task) {
    const completed = task.status === "Todo";

    updateTask({
      ...task,
      status: completed ? "Completed" : "Todo",
      completedAt: completed ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    });
  }

  function removeTask(task: Task) {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  }

  function renderTask(task: Task) {
    return (
      <div
        key={task.id}
        className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-colors dark:border-gray-700 dark:bg-gray-900"
      >
        <button
          onClick={() => toggleTask(task)}
          title="Toggle completion"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
            task.status === "Completed"
              ? "border-green-600 bg-green-600 text-white"
              : "border-gray-400 dark:border-gray-500"
          }`}
        >
          {task.status === "Completed" && <Check size={13} />}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-medium ${
              task.status === "Completed"
                ? "text-gray-400 line-through dark:text-gray-500"
                : "text-gray-900 dark:text-gray-100"
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded bg-gray-100 px-2 py-1 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {task.priority} priority
            </span>

            {task.deadline && (
              <span className="rounded bg-gray-100 px-2 py-1 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                Deadline: {new Date(task.deadline).toLocaleString()}
              </span>
            )}

            {task.reminder && (
              <span className="rounded bg-gray-100 px-2 py-1 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                Reminder: {new Date(task.reminder).toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => openEditForm(task)}
            title="Edit task"
            className="rounded p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          >
            <Pencil size={15} />
          </button>

          <button
            onClick={() => removeTask(task)}
            title="Delete task"
            className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        onClick={openCreateForm}
        className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 transition hover:border-gray-500 hover:text-gray-900 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-500 dark:hover:text-gray-100"
      >
        <Plus size={16} />
        Add Task
      </button>

      <div className="space-y-2">
        {todoTasks.map(renderTask)}

        {todoTasks.length === 0 && (
          <p className="py-2 text-sm text-gray-400 dark:text-gray-500">
            No pending tasks.
          </p>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="border-t border-gray-200 pt-3 dark:border-gray-700">
          <button
            onClick={() => setShowCompleted((current) => !current)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
          >
            {showCompleted ? "Hide" : "Show"} Completed
            <span className="text-xs text-gray-400 dark:text-gray-500">
              ({completedTasks.length})
            </span>
          </button>

          {showCompleted && (
            <div className="mt-3 space-y-2">
              {completedTasks.map(renderTask)}
            </div>
          )}

          <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
            Completed tasks are automatically deleted after 30 days.
          </p>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {editingTask ? "Edit Task" : "Create Task"}
              </h3>

              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-md p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4">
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
                  value={reminder}
                  onChange={(event) => setReminder(event.target.value)}
                  className={inputStyles}
                />
              </div>

              <div>
                <label className={labelStyles}>Deadline</label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                  className={inputStyles}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={saveTask}
                disabled={!title.trim()}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                {editingTask ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskSection;
