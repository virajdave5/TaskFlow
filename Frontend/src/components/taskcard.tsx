
import { Circle, CheckCircle2 } from "lucide-react";
import type { Task } from "../types/task";

interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

function TaskCard({ task, onToggle, onEdit }: TaskCardProps) {
  const isCompleted = task.status === "Completed";

  return (
    <div className="group flex items-center gap-3 rounded-lg px-3 py-3 transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-800/70">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={isCompleted ? "Mark as to-do" : "Mark as completed"}
        className="shrink-0"
      >
        {isCompleted ? (
          <CheckCircle2
            size={19}
            className="text-gray-500 dark:text-gray-400"
          />
        ) : (
          <Circle
            size={19}
            className="text-gray-400 transition-colors group-hover:text-gray-700 dark:text-gray-500 dark:group-hover:text-gray-200"
          />
        )}
      </button>

      <button
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 text-left"
      >
        <p
          className={`truncate text-sm ${
            isCompleted
              ? "text-gray-400 line-through dark:text-gray-500"
              : "text-gray-800 dark:text-gray-200"
          }`}
        >
          {task.title}
        </p>
      </button>
    </div>
  );
}

export default TaskCard;
