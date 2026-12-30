import { useState } from "react";
import { createPortal } from "react-dom";
import { Bell, CalendarDays, ChevronDown } from "lucide-react";
import { getTaskDateLimits, isWithinTaskDateLimits } from "../utils/task-date-limits";

interface Props {
  label: "deadline" | "reminder" | "target date";
  value: string | null;
  onChange: (value: string | null) => void;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number | string) => String(n).padStart(2, "0");
const field = "rounded-lg border border-stone-300 bg-white px-2 py-2 text-center text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100";

function toParts(value: string | null) {
  const date = value ? new Date(value.length === 10 ? `${value}T00:00` : value) : new Date();
  return {
    day: date.getDate(),
    month: date.getMonth(),
    year: String(date.getFullYear()),
    hour: pad(date.getHours() % 12 || 12),
    minute: pad(date.getMinutes()),
    pm: date.getHours() >= 12,
  };
}

export default function DateTimePicker({ label, value, onChange }: Props) {
  const Icon = label === "reminder" ? Bell : CalendarDays;
  const [open, setOpen] = useState(false);
  const [p, setP] = useState(() => toParts(value));
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof p>) => {
    setP((current) => ({ ...current, ...patch }));
    setError("");
  };
  const year = Number(p.year);
  const daysInMonth = new Date(year, p.month + 1, 0).getDate();
  const offset = new Date(year, p.month, 1).getDay();

  function confirm() {
    const hour = Number(p.hour);
    const minute = Number(p.minute);
    if (!p.hour || !p.minute || hour < 1 || hour > 12 || minute > 59) {
      setError("Enter an hour from 1 to 12 and minutes from 0 to 59.");
      return;
    }
    const day = Math.min(p.day, daysInMonth);
    let next = `${p.year}-${pad(p.month + 1)}-${pad(day)}T${pad((hour % 12) + (p.pm ? 12 : 0))}:${pad(minute)}`;
    if (label === "target date") next = next.slice(0, 10);
    const limits = getTaskDateLimits();
    if (next !== value?.slice(0, 16) && !isWithinTaskDateLimits(label === "target date" ? `${next}T23:59` : next, limits.min, limits.max)) {
      setError("Choose a date from today up to one year ahead.");
      return;
    }
    onChange(next);
    setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-600 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-blue-300"
        onClick={() => { setP(toParts(value)); setError(""); setOpen(true); }}
      >
        <Icon size={18} />
        <span className="flex-1">
          {value ? `${label[0].toUpperCase() + label.slice(1)}: ${label === "target date" ? new Date(`${value}T00:00`).toLocaleDateString() : new Date(value).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })}` : `Add ${label}`}
        </span>
        <ChevronDown size={16} />
      </button>
      {value && (
        <button type="button" className="px-3 text-xs text-stone-500 hover:text-red-600" onClick={() => onChange(null)}>
          Remove {label}
        </button>
      )}
      {open && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-3">
          <div role="dialog" aria-label={`Select ${label}`} className="max-h-[94vh] w-full max-w-xs overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl dark:bg-stone-900">
            <div className="mb-3 flex gap-2">
              <select aria-label="Month" className={`${field} flex-1`} value={p.month} onChange={(e) => set({ month: Number(e.target.value) })}>
                {months.map((name, i) => <option key={name} value={i}>{name}</option>)}
              </select>
              <select aria-label="Year" className={`${field} w-24`} value={p.year} onChange={(e) => set({ year: e.target.value })}>
                {[...new Set([Number(p.year), new Date().getFullYear(), new Date().getFullYear() + 1])].sort().map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="text-stone-400">{d}</span>)}
              {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                <button key={d} type="button" onClick={() => set({ day: d })} className={`h-8 rounded-lg ${p.day === d ? "bg-blue-600 text-white" : "text-stone-800 hover:bg-blue-50 dark:text-stone-100 dark:hover:bg-slate-800"}`}>{d}</button>
              ))}
            </div>
            <div className={label === "target date" ? "hidden" : "mt-3 flex items-center justify-center gap-2"}>
              <select aria-label="Hour" className={`${field} w-16`} value={p.hour} onChange={(e) => set({ hour: e.target.value })}>
                {Array.from({ length: 12 }, (_, i) => pad(i + 1)).map((v) => <option key={v}>{v}</option>)}
              </select>
              <span>:</span>
              <select aria-label="Minute" className={`${field} w-16`} value={p.minute} onChange={(e) => set({ minute: e.target.value })}>
                {Array.from({ length: 60 }, (_, i) => pad(i + 0)).map((v) => <option key={v}>{v}</option>)}
              </select>
              {["AM", "PM"].map((m) => (
                <button key={m} type="button" aria-pressed={p.pm === (m === "PM")} onClick={() => set({ pm: m === "PM" })} className={p.pm === (m === "PM") ? "rounded-lg bg-blue-600 px-3 py-2 text-sm text-white" : field}>{m}</button>
              ))}
            </div>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className={field} onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white" onClick={confirm}>Confirm</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
