import { useState } from "react";
import { MoreHorizontal } from "lucide-react";

const colors = ["bg-indigo-500", "bg-orange-500", "bg-emerald-500", "bg-pink-500", "bg-sky-500"];

// eslint-disable-next-line react-refresh/only-export-components
export const dotColor = (id: string) =>
  colors[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % colors.length];

export default function RowMenu({ name, onRename, onDelete }: { name: string; onRename: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "block w-full px-4 py-2 text-left text-sm hover:bg-stone-100 dark:hover:bg-stone-800";
  return (
    <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button type="button" aria-label={`Options for ${name}`} onClick={() => setOpen(!open)} className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800">
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div className="absolute right-0 z-20 w-36 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-900">
          <button type="button" className={item} onClick={() => { setOpen(false); onRename(); }}>Rename</button>
          <button type="button" className={`${item} text-red-600`} onClick={() => { setOpen(false); onDelete(); }}>Delete</button>
        </div>
      )}
    </div>
  );
}
