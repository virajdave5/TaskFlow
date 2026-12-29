import { useState, type ReactNode } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { useAppData } from "../services/app-data-hooks";
import TaskSection from "./task-section";
import RowMenu, { dotColor } from "./row-menu";
import ListForm from "./list-form";
import ProjectForm from "./ProjectForm";
import { ProjectControls, ProjectSummary } from "./project-extras";

interface Props {
  filters: { search: string; priorityFilter: string; completionFilter: string; deadlineFilter: string };
  onCreateOpen: (parent?: { tab?: "list" | "project" }) => void;
}

const card = "rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900";
const inner = "rounded-2xl border border-stone-200 p-3 dark:border-stone-700";

function Heading({ title, onAdd }: { title: string; onAdd?: () => void }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-2xl font-extrabold">{title}</h3>
      {onAdd && <button type="button" aria-label={`Add to ${title}`} onClick={onAdd} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-stone-800"><Plus size={22} /></button>}
    </div>
  );
}

function readClosed(): string[] {
  try {
    return JSON.parse(localStorage.getItem("taskflow_closed_lists") ?? "[]");
  } catch {
    return [];
  }
}

export default function HomeBoard({ filters, onCreateOpen }: Props) {
  const { tasks, lists, projects, updateList, deleteList, updateProject, deleteProject } = useAppData();
  const [closed, setClosed] = useState(readClosed);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const list = lists.find((l) => l.id === editing);
  const editProject = projects.find((p) => p.id === editing);
  const project = projects.find((p) => p.id === openId);

  function toggle(id: string) {
    const next = closed.includes(id) ? closed.filter((x) => x !== id) : [...closed, id];
    setClosed(next);
    try {
      localStorage.setItem("taskflow_closed_lists", JSON.stringify(next));
    } catch {
      // Remembering open lists is optional.
    }
  }

  const empty = (text: string): ReactNode => <p className="text-stone-500">{text}</p>;

  return (
    <div className="space-y-5">
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className={card}>
          <Heading title="Tasks" />
          <TaskSection {...filters} quickAdd />
        </section>

        <section className={card}>
          <Heading title="Lists" onAdd={() => onCreateOpen({ tab: "list" })} />
          <div className="space-y-3">
            {lists.length === 0 && empty("No lists yet.")}
            {lists.map((l) => (
              <div key={l.id} className={inner}>
                <div className="flex items-center gap-2">
                  <button type="button" aria-expanded={!closed.includes(l.id)} onClick={() => toggle(l.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-lg font-bold">
                    <ChevronDown size={18} className={closed.includes(l.id) ? "-rotate-90" : ""} />
                    <span className={`h-3 w-3 shrink-0 rounded-full ${dotColor(l.id)}`} />
                    <span className="truncate">{l.name}</span>
                    <span className="text-sm text-stone-400">{tasks.filter((t) => t.listId === l.id && t.status === "Todo").length}</span>
                  </button>
                  <RowMenu name={l.name} onRename={() => setEditing(l.id)} onDelete={() => { if (window.confirm(`Delete "${l.name}"?`)) void deleteList(l.id); }} />
                </div>
                {!closed.includes(l.id) && <div className="mt-2"><TaskSection listId={l.id} {...filters} quickAdd /></div>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={card}>
        <Heading title="Projects" onAdd={() => onCreateOpen({ tab: "project" })} />
        {projects.length === 0 && empty("No projects yet.")}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[...projects].sort((a, b) => Number(b.isPinned ?? false) - Number(a.isPinned ?? false)).map((p) => (
            <button key={p.id} type="button" aria-expanded={openId === p.id} onClick={() => setOpenId(openId === p.id ? null : p.id)} className={`${inner} text-left ${openId === p.id ? "!border-indigo-600 ring-1 ring-indigo-600" : "hover:border-indigo-300"}`}>
              <span className="text-lg font-bold">{p.isPinned ? "📌 " : ""}{p.name}</span>
              <ProjectSummary project={p} />
            </button>
          ))}
        </div>

        {project && (
          <div key={project.id} className={`${inner} mt-4 !p-5`}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-2xl font-extrabold">{project.name}</h4>
                <p className="text-stone-500">{project.description}</p>
              </div>
              <RowMenu name={project.name} onRename={() => setEditing(project.id)} onDelete={() => { if (window.confirm(`Delete "${project.name}"?`)) void deleteProject(project.id); }} />
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-2">
              <TaskSection projectId={project.id} {...filters} quickAdd />
              <ProjectControls project={project} onChange={(p) => void updateProject(p)} />
            </div>
          </div>
        )}
      </section>

      {list && <ListForm initialName={list.name} onCancel={() => setEditing(null)} onSave={(name) => { void updateList({ ...list, name }); setEditing(null); }} />}
      {editProject && <ProjectForm initialProject={editProject} onCancel={() => setEditing(null)} onSave={(name, description) => { void updateProject({ ...editProject, name, description }); setEditing(null); }} />}
    </div>
  );
}
