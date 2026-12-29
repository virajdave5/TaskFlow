import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

interface Group {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

export default function FilterMenu({ groups }: { groups: Group[] }) {
  const [open, setOpen] = useState(false);
  const active = groups.filter((g) => g.value !== g.options[0]).length;

  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 shadow-sm hover:border-indigo-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
        <SlidersHorizontal size={16} />
        Filters
        {active > 0 && <span className="rounded-full bg-indigo-600 px-2 text-xs text-white">{active}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-72 space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl dark:border-stone-700 dark:bg-stone-900">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 text-xs font-semibold text-stone-400">{group.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((option) => (
                    <button key={option} type="button" aria-pressed={group.value === option} onClick={() => group.onChange(option)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${group.value === option ? "bg-indigo-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-indigo-50 dark:bg-stone-800 dark:text-stone-300"}`}>
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {active > 0 && (
              <button type="button" className="text-xs font-medium text-indigo-600" onClick={() => groups.forEach((g) => g.onChange(g.options[0]))}>
                Clear all
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
