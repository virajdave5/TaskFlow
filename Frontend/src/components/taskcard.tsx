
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

  function handleToggle() {
    setIsAnimating(true);
    onToggle(task.id);

    window.setTimeout(() => {
      setIsAnimating(false);
    }, 250);
  }

  return (
    <div className="group flex items-center gap-4 rounded-xl px-4 py-4 transition-all duration-200 hover:bg-stone-100/80 dark:hover:bg-stone-800/70">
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
            strokeWidth={1.8}
            className="text-emerald-600 transition-colors duration-200 dark:text-emerald-400"
          />
        ) : (
          <Circle
            size={23}
            strokeWidth={1.7}
            className="text-stone-400 transition-colors duration-200 group-hover:text-stone-700 dark:text-stone-500 dark:group-hover:text-stone-200"
          />
        )}
      </button>

      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 text-left"
      >
        <p
          className={`truncate text-base font-medium transition-all duration-200 ${
            isCompleted
              ? "text-stone-400 line-through dark:text-stone-500"
              : "text-stone-800 dark:text-stone-200"
          }`}
        >
          {task.title}
        </p>

        {task.description && (
          <p className="mt-1 truncate text-sm text-stone-500 dark:text-stone-400">
            {task.description}
          </p>
        )}
      </button>
    </div>
  );
}

export default TaskCard;
