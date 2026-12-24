
import { useState } from "react";
import { FolderOpen, Plus } from "lucide-react";

import { useAppData } from "../services/app-data-hooks";
import type { TaskList } from "../types/tasklist";

import ListCard from "../components/list-card";
import ListForm from "../components/list-form";
import TaskSection from "../components/task-section";

function ListsPage() {
  const { lists, tasks, addList, updateList, deleteList } = useAppData();

  const [editingList, setEditingList] = useState<TaskList | null>(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);

  function handleCreateList(name: string) {
    if (!name.trim()) return;

    const now = new Date().toISOString();

    const newList: TaskList = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: now,
      updatedAt: now,
    };

    addList(newList);
    setIsCreateFormOpen(false);
  }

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
      `Are you sure you want to delete "${list.name}" and its tasks?`
    );

    if (confirmed) {
      deleteList(listId);
    }
  }

  return (
    <section className="mt-10">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Your Lists
          </h3>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your independent lists and their tasks.
          </p>
        </div>

        <button
          onClick={() => setIsCreateFormOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
        >
          <Plus size={17} />
          New List
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white text-center dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-4 rounded-full bg-gray-100 p-4 dark:bg-gray-800">
            <FolderOpen size={28} className="text-gray-500 dark:text-gray-400" />
          </div>

          <h4 className="font-semibold text-gray-900 dark:text-gray-100">
            No lists yet
          </h4>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Create your first list to get started.
          </p>

          <button
            onClick={() => setIsCreateFormOpen(true)}
            className="mt-5 flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
          >
            <Plus size={16} />
            Create List
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {lists.map((list) => {
            const taskCount = tasks.filter(
              (task) => task.listId === list.id
            ).length;

            return (
              <ListCard
                key={list.id}
                list={list}
                taskCount={taskCount}
                onRename={setEditingList}
                onDelete={handleDelete}
              >
                <TaskSection listId={list.id} />
              </ListCard>
            );
          })}
        </div>
      )}

      {isCreateFormOpen && (
        <ListForm
          onSave={handleCreateList}
          onCancel={() => setIsCreateFormOpen(false)}
        />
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
