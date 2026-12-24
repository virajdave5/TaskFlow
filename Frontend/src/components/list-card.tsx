
import { useState } from "react";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import type { TaskList } from "../types/tasklist";

interface ListCardProps {
  list: TaskList;
  taskCount: number;
  children: React.ReactNode;
  onRename: (list: TaskList) => void;
  onDelete: (listId: string) => void;
}

function ListCard({
  list,
  taskCount,
  children,
  onRename,
  onDelete,
}: ListCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors duration-200 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center justify-between bg-white p-4 transition-colors dark:bg-gray-900">
        <button
          onClick={() => setIsExpanded((current) => !current)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <ChevronDown
            size={18}
            className={`shrink-0 text-gray-500 transition-transform duration-300 dark:text-gray-400 ${
              isExpanded ? "" : "-rotate-90"
            }`}
          />

          <span className="truncate font-medium text-gray-900 dark:text-gray-100">
            {list.name}
          </span>

          <span className="text-xs text-gray-400 dark:text-gray-500">
            {taskCount}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => onRename(list)}
            className="rounded-md px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          >
            Rename
          </button>

          <button
            onClick={() => onDelete(list.id)}
            className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            aria-label="Delete list"
          >
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-gray-100 bg-white px-5 py-3 dark:border-gray-700 dark:bg-gray-950">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListCard;
