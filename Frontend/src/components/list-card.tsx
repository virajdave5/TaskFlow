
import { useState } from "react";
import { ChevronDown, MoreHorizontal, Trash2 } from "lucide-react";
import { dotColor } from "./row-menu";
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function handleRename() {
    setIsMenuOpen(false);
    onRename(list);
  }

  function handleDelete() {
    setIsMenuOpen(false);
    onDelete(list.id);
  }

  return (
    <div className="overflow-visible rounded-2xl border border-stone-200 bg-white transition-colors duration-200 dark:border-stone-700 dark:bg-stone-900">
      <div className="flex items-center justify-between gap-3 p-5">
        <button
          type="button"
          onClick={() => setIsExpanded((current) => !current)}
          aria-expanded={isExpanded}
          aria-label={`Show or hide ${list.name}`}
          className="rounded-lg p-1 hover:bg-indigo-50 dark:hover:bg-slate-800"
        >
          <ChevronDown
            size={20}
            className={`shrink-0 text-stone-500 transition-transform duration-300 dark:text-stone-400 ${
              isExpanded ? "" : "-rotate-90"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => setIsExpanded((current) => !current)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-indigo-50 dark:hover:bg-slate-800"
        >

          <span className={`h-3 w-3 shrink-0 rounded-full ${dotColor(list.id)}`} />
          <span className="truncate text-base font-semibold text-stone-900 dark:text-stone-100">
            {list.name}
          </span>

          <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
            {taskCount}
          </span>
        </button>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            aria-label="List options"
            aria-expanded={isMenuOpen}
            className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <MoreHorizontal size={21} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-900">
              <button
                type="button"
                onClick={handleRename}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-stone-700 transition-colors hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                Rename
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-stone-100 rounded-b-2xl bg-[#f7fbff] px-5 py-4 dark:border-stone-800 dark:bg-stone-950">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListCard;
