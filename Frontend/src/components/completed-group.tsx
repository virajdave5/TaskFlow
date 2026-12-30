import { useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { useAppData } from "../services/app-data-hooks";
import CompleteTick from "./complete-tick";

export default function CompletedGroup({ kind }: { kind: "list" | "project" }) {
  const { lists, projects, deleteList, deleteProject } = useAppData();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const items = kind === "list" ? lists.filter((l) => l.isCompleted) : projects.filter((p) => p.status === "Done");
  const remove = (id: string) => (kind === "list" ? deleteList(id) : deleteProject(id));

  if (items.length === 0) return null;

  return (
    <div className="mt-4 border-t border-stone-200 pt-3 dark:border-stone-700">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-2 font-bold text-stone-500">
        <ChevronDown size={18} className={open ? "" : "-rotate-90"} /> Completed ({items.length})
      </button>
      {open && (
        <>
          <button type="button" onClick={() => setConfirming(true)} className="mt-2 text-sm font-bold text-red-600">Delete all</button>
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 border-b border-stone-200 py-2 dark:border-stone-700">
              <CompleteTick {...(kind === "list" ? { listId: item.id } : { projectId: item.id })} />
              <span className="min-w-0 flex-1 truncate text-stone-500 line-through">{item.name}</span>
              <button type="button" aria-label={`Delete ${item.name}`} onClick={() => void remove(item.id)} className="text-stone-400 hover:text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
        </>
      )}
      {confirming && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
          <div role="alertdialog" aria-label="Delete all completed" className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-stone-900">
            <h4 className="text-xl font-extrabold">Are you sure?</h4>
            <p className="mt-2 text-stone-500">Your completed {kind}s will be permanently deleted.</p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" autoFocus onClick={() => setConfirming(false)} className="rounded-full border border-stone-300 px-5 py-2 font-bold dark:border-stone-600">Cancel</button>
              <button type="button" onClick={() => { items.forEach((item) => void remove(item.id)); setConfirming(false); }} className="rounded-full bg-red-500 px-5 py-2 font-bold text-white">Delete all</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
