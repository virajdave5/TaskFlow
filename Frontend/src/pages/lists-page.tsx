
import { useState } from "react";
import { FolderOpen, Plus } from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { TaskList } from "../types/tasklist";

import ListCard from "../components/list-card";
import ListForm from "../components/list-form";
import TaskSection from "../components/task-section";

interface ListsPageProps {
  onCreateOpen?: (parent?: { listId?: string | null; projectId?: string | null; tab?: "list" }) => void;
}

function ListsPage({ onCreateOpen }: ListsPageProps) {
  const { lists, tasks, updateList, deleteList } = useAppData();

  const [editingList, setEditingList] = useState<TaskList | null>(null);

  function handleRename(name: string) {
    if (!editingList || !name.trim()) return;

    updateList({
      ...editingList,
      name: name.trim(),
      updatedAt: new Date().toISOString(),
    });

    setEditingList(null);
  }

  function handleDelete(listId: string) {
    const list = lists.find((item) => item.id === listId);
    if (!list) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${list.name}"? Its tasks will be kept.`
    );

    if (confirmed) {
      deleteList(listId);
    }
  }

  return (
    <section className="mt-10 w-full">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            Your Lists
          </h3>

          <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
            Manage your lists and their tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCreateOpen?.({ tab: "list" })}
          className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-base font-medium text-white transition-all duration-200 hover:bg-indigo-600 active:scale-95 dark:bg-indigo-400 dark:text-slate-950 dark:hover:bg-indigo-300"
        >
          <Plus size={19} />
          New List
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 text-center dark:border-stone-700 dark:bg-stone-900">
          <div className="mb-5 rounded-2xl bg-stone-100 p-5 dark:bg-stone-800">
            <FolderOpen
              size={32}
              strokeWidth={1.6}
              className="text-stone-500 dark:text-stone-400"
            />
          </div>

          <h4 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
            No lists yet
          </h4>

          <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
            Create your first list to get started.
          </p>

          <button
            type="button"
            onClick={() => onCreateOpen?.({ tab: "list" })}
            className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-base font-medium text-white transition-colors hover:bg-indigo-600 dark:bg-indigo-400 dark:text-slate-950 dark:hover:bg-indigo-300"
          >
            <Plus size={18} />
            Create List
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {lists.map((list) => {
            const taskCount = tasks.filter(
              (task) => task.listId === list.id && task.status === "Todo"
            ).length;

            return (
              <ListCard
                key={list.id}
                list={list}
                taskCount={taskCount}
                onRename={setEditingList}
                onDelete={handleDelete}
              >
                <TaskSection
                  listId={list.id}
                  onCreateOpen={onCreateOpen}
                />
              </ListCard>
            );
          })}
        </div>
      )}

      {editingList && (
        <ListForm
          initialName={editingList.name}
          onSave={handleRename}
          onCancel={() => setEditingList(null)}
        />
      )}
    </section>
  );
}

export default ListsPage;
