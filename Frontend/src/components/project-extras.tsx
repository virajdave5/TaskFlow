import { Pin } from "lucide-react";
import type { Project } from "../types/project";
import { useAppData } from "../services/app-data-hooks";
import DateTimePicker from "./date-time-picker";

export function ProjectSummary({ project }: { project: Project }) {
  const { tasks } = useAppData();
  const own = tasks.filter((t) => t.projectId === project.id);
  const done = own.filter((t) => t.status === "Completed").length;
  const percent = own.length ? Math.round((done / own.length) * 100) : 0;
  const days = project.targetDate
    ? Math.round((new Date(`${project.targetDate}T00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)
    : null;
  const late = days !== null && days < 0 && project.status !== "Done";

  return (
    <div className="mt-3">
      <div className="h-3.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
        <div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className={`mt-1.5 text-sm font-bold ${late ? "text-red-600" : "text-stone-600 dark:text-stone-300"}`}>
        {done} of {own.length} done · {percent}% · {project.status || "Active"}
        {days !== null && (days < 0 ? ` · ${-days} days past target` : ` · ${days} days left`)}
      </p>
    </div>
  );
}

export function ProjectControls({ project, onChange }: { project: Project; onChange: (p: Project) => void }) {
  const links = [...new Set(project.notes?.match(/https?:\/\/[^\s<>"]+/g) ?? [])];
  const box = "rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

  return (
    <div className="mb-6 mt-4 space-y-3">
      <ProjectSummary project={project} />
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Project status" className={box} value={project.status || "Active"} onChange={(e) => onChange({ ...project, status: e.target.value })}>
          {["Planning", "Active", "On hold", "Done"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" aria-pressed={!!project.isPinned} className={`${box} flex items-center gap-1.5`} onClick={() => onChange({ ...project, isPinned: !project.isPinned })}>
          <Pin size={15} fill={project.isPinned ? "currentColor" : "none"} /> {project.isPinned ? "Pinned" : "Pin"}
        </button>
        <DateTimePicker label="target date" value={project.targetDate ?? null} onChange={(targetDate) => onChange({ ...project, targetDate })} />
      </div>
      <textarea
        key={project.id}
        aria-label="Project notes"
        rows={4}
        maxLength={5000}
        defaultValue={project.notes ?? ""}
        placeholder="Notes, ideas and links (saved when you click away)"
        className={`${box} w-full`}
        onBlur={(e) => { if (e.target.value !== (project.notes ?? "")) onChange({ ...project, notes: e.target.value }); }}
      />
      {links.map((url) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-indigo-600 underline dark:text-indigo-300">{url}</a>
      ))}
    </div>
  );
}
