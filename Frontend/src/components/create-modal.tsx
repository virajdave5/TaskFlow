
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
  Plus,
  Trash2,
  ChevronDown,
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
}

const emptyTask = (): TaskDraft => ({
  title: "",
  description: "",
  priority: "Medium",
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
  const [showDeadline, setShowDeadline] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showPriority, setShowPriority] = useState(false);

  const limits = getDateLimits();

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 outline-none transition focus:border-stone-400 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:bg-stone-800";

  const optionStyles =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800";

  function toggle(
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) {
    setter((current) => !current);
  }

  function update(patch: Partial<TaskDraft>) {
    onChange({ ...value, ...patch });
  }

  function expandable(
    open: boolean,
    content: React.ReactNode
  ) {
    return (
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-3 pb-3">{content}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-0.5" : "space-y-1"}>
      <button
        type="button"
        onClick={() => toggle(setShowDetails)}
        className={optionStyles}
      >
        <AlignLeft size={18} />
        <span className="flex-1">Add details</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            showDetails ? "rotate-180" : ""
          }`}
        />
      </button>

      {expandable(
        showDetails,
        <textarea
          value={value.description}
          onChange={(event) => update({ description: event.target.value })}
          rows={compact ? 2 : 3}
          placeholder="Add details..."
          className={`${inputStyles} resize-none`}
        />
      )}

      <button
        type="button"
        onClick={() => toggle(setShowDeadline)}
        className={optionStyles}
      >
        <CalendarDays size={18} />
        <span className="flex-1">
          {value.deadline
            ? `Deadline: ${new Date(value.deadline).toLocaleString()}`
            : "Add deadline"}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            showDeadline ? "rotate-180" : ""
          }`}
        />
      </button>

      {expandable(
        showDeadline,
        <div className="space-y-2">
          <input
            type="datetime-local"
            min={limits.min}
            max={limits.max}
            value={value.deadline ?? ""}
            onChange={(event) =>
              update({ deadline: event.target.value || null })
            }
            className={inputStyles}
          />
          {value.deadline && (
            <button
              type="button"
              onClick={() => update({ deadline: null })}
              className="text-xs text-stone-500 hover:text-red-500"
            >
              Remove deadline
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => toggle(setShowReminder)}
        className={optionStyles}
      >
        <Bell size={18} />
        <span className="flex-1">
          {value.reminder
            ? `Reminder: ${new Date(value.reminder).toLocaleString()}`
            : "Add reminder"}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            showReminder ? "rotate-180" : ""
          }`}
        />
      </button>

      {expandable(
        showReminder,
        <div className="space-y-2">
          <input
            type="datetime-local"
            min={limits.min}
            max={limits.max}
            value={value.reminder ?? ""}
            onChange={(event) =>
              update({ reminder: event.target.value || null })
            }
            className={inputStyles}
          />
          {value.reminder && (
            <button
              type="button"
              onClick={() => update({ reminder: null })}
              className="text-xs text-stone-500 hover:text-red-500"
            >
              Remove reminder
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => toggle(setShowPriority)}
        className={optionStyles}
      >
        <Flag size={18} />
        <span className="flex-1">{value.priority} priority</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            showPriority ? "rotate-180" : ""
          }`}
        />
      </button>

      {expandable(
        showPriority,
        <select
          value={value.priority}
          onChange={(event) =>
            update({ priority: event.target.value as TaskPriority })
          }
          className={inputStyles}
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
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
          size={16}
          className="shrink-0 text-stone-400"
        />
        <input
          value={value.title}
          onChange={(event) =>
            onChange({ ...value, title: event.target.value })
          }
          placeholder="Task name"
          className="min-w-0 flex-1 bg-transparent py-1 text-sm text-stone-800 outline-none placeholder:text-stone-400 dark:text-stone-100"
        />

        <button
          type="button"
          onClick={() => setShowSettings((current) => !current)}
          title="Task options"
          aria-label="Task options"
          className={`rounded-lg p-2 transition ${
            showSettings
              ? "bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-white"
              : "text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-700"
          }`}
        >
          <ChevronDown
            size={16}
            className={`transition-transform duration-200 ${
              showSettings ? "rotate-180" : ""
            }`}
          />
        </button>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove task"
            className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          showSettings
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-2">
            <TaskSettings
              value={value}
              onChange={onChange}
              compact={compact}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateModal({
  onClose,
  onCreateTask,
  onCreateList,
  onCreateProject,
}: CreateModalProps) {
  const [activeTab, setActiveTab] = useState<CreateTab>("task");

  const [task, setTask] = useState<TaskDraft>(emptyTask());
  const [listName, setListName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [listTasks, setListTasks] = useState<TaskDraft[]>([]);
  const [projectTasks, setProjectTasks] = useState<TaskDraft[]>([]);

  const [newListTask, setNewListTask] = useState<TaskDraft>(emptyTask());
  const [newProjectTask, setNewProjectTask] = useState<TaskDraft>(emptyTask());

  const inputStyles =
    "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 outline-none transition focus:border-stone-400 focus:bg-white dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:bg-stone-800";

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
    onCreateList(listName.trim(), listTasks);
  }

  function submitProject() {
    if (!projectName.trim()) return;

    onCreateProject(
      projectName.trim(),
      projectDescription.trim(),
      projectTasks
    );
  }

  const tabs: {
    id: CreateTab;
    label: string;
    icon: typeof CheckSquare;
  }[] = [
    { id: "task", label: "Task", icon: CheckSquare },
    { id: "list", label: "List", icon: List },
    { id: "project", label: "Project", icon: FolderKanban },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-stone-200 bg-[#faf9f6] shadow-2xl dark:border-stone-700 dark:bg-stone-900">
        <div className="flex items-center justify-between px-6 pb-4 pt-5">
          <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
            Create new
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-200 dark:hover:bg-stone-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 px-6">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                activeTab === id
                  ? "bg-stone-800 text-white shadow-sm dark:bg-stone-100 dark:text-stone-900"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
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
                placeholder="What needs to be done?"
                className="w-full border-0 border-b border-stone-200 bg-transparent px-1 py-3 text-xl font-medium text-stone-900 outline-none placeholder:text-stone-400 focus:border-stone-500 dark:border-stone-700 dark:text-stone-100"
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
                placeholder="List name"
                className="w-full border-0 border-b border-stone-200 bg-transparent px-1 py-3 text-xl font-medium text-stone-900 outline-none placeholder:text-stone-400 focus:border-stone-500 dark:border-stone-700 dark:text-stone-100"
              />

              <div className="rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-800">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Tasks in this list
                </p>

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

                <div className="mt-3 rounded-xl bg-stone-50 p-3 dark:bg-stone-900">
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
                    placeholder="Add a task..."
                    className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-stone-400 dark:text-stone-100"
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
                    className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-200 disabled:opacity-40 dark:text-stone-200 dark:hover:bg-stone-700"
                  >
                    <Plus size={16} />
                    Add task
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
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="Project name"
                className="w-full border-0 border-b border-stone-200 bg-transparent px-1 py-3 text-xl font-medium text-stone-900 outline-none placeholder:text-stone-400 focus:border-stone-500 dark:border-stone-700 dark:text-stone-100"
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

              <div className="rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-800">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Tasks in this project
                </p>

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

                <div className="mt-3 rounded-xl bg-stone-50 p-3 dark:bg-stone-900">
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
                    placeholder="Add a task..."
                    className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-stone-400 dark:text-stone-100"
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
                    className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-200 disabled:opacity-40 dark:text-stone-200 dark:hover:bg-stone-700"
                  >
                    <Plus size={16} />
                    Add task
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4 dark:border-stone-700">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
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
            className="rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
          >
            Create {activeTab}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateModal;
