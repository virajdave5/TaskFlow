
import { useState } from "react";
import { Circle, CheckCircle2 } from "lucide-react";
import type { Task } from "../types/task";

interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

function TaskCard({ task, onToggle, onEdit }: TaskCardProps) {
  const isCompleted = task.status === "Completed";
  const [isAnimating, setIsAnimating] = useState(false);

  function handleToggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    setIsAnimating(true);
    onToggle(task.id);

    window.setTimeout(() => {
      setIsAnimating(false);
    }, 250);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onEdit(task);
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit(task)}
      onKeyDown={handleKeyDown}
      className="group flex w-full cursor-pointer items-center gap-4 rounded-xl px-4 py-4 text-left transition-all duration-200 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isCompleted ? "Mark as to-do" : "Mark as completed"}
        className={`shrink-0 transition-transform duration-200 ${
          isAnimating ? "scale-90" : "scale-100"
        }`}
      >
        {isCompleted ? (
          <CheckCircle2
            size={23}
            strokeWidth={2}
            className="text-emerald-600 transition-colors duration-200"
          />
        ) : (
          <Circle
            size={23}
            strokeWidth={1.7}
            className="text-slate-400 transition-colors duration-200 group-hover:text-indigo-600"
          />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-base font-medium transition-all duration-200 ${
            isCompleted
              ? "text-slate-400 line-through"
              : "text-slate-900 dark:text-white"
          }`}
        >
          {task.title}
        </p>

        {task.description && (
          <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
            {task.description}
          </p>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
