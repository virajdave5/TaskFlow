import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { useAppData } from "../services/app-data-hooks";
import CompletedGroup from "./completed-group";
import CompleteTick from "./complete-tick";
import TaskSection from "./task-section";
import RowMenu from "./row-menu";
import ListForm from "./list-form";
import ProjectForm from "./ProjectForm";
import { ProjectControls, ProjectSummary } from "./project-extras";

interface Props {
  filters: { search: string; priorityFilter: string; completionFilter: string; deadlineFilter: string };
  onCreateOpen: (parent?: { tab?: "list" | "project" }) => void;
}

const card = "rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900";
const inner = "rounded-2xl border border-stone-200 bg-white p-3 transition hover:shadow-md dark:bg-stone-900 dark:border-stone-700";

function Heading({ title, onAdd }: { title: string; onAdd?: () => void }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-2xl font-extrabold">{title}</h3>
      {onAdd && <button type="button" aria-label={`Add to ${title}`} onClick={onAdd} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-stone-800"><Plus size={22} /></button>}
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

  // Closing a tall card shortens the page. Hold its height so the view stays put,
  // then release the extra space as the user scrolls up.
  const release = useRef<() => void>(() => {});
  useEffect(() => () => release.current(), []);

  function closeProject() {
    release.current();
    let height = window.scrollY + window.innerHeight;
    const shrink = () => {
      height = Math.min(height, window.scrollY + window.innerHeight);
      document.body.style.minHeight = `${height}px`;
    };
    shrink();
    window.addEventListener("scroll", shrink, { passive: true });
    release.current = () => {
      window.removeEventListener("scroll", shrink);
      document.body.style.minHeight = "";
    };
    setOpenId(null);
  }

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

  const hour = new Date().getHours();
  const left = tasks.filter((t) => t.status === "Todo").length;

  return (
    <div className="space-y-5">
      <p className="text-xl font-extrabold">
        Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}! {left ? `${left} task${left === 1 ? "" : "s"} to go.` : "All done, enjoy your day."}
      </p>
      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <section className={`${card} !bg-blue-50 dark:!bg-stone-900`}>
          <Heading title="Tasks" />
          <TaskSection {...filters} quickAdd />
        </section>

        <section className={`${card} !bg-amber-50 dark:!bg-stone-900`}>
          <Heading title="Lists" onAdd={() => onCreateOpen({ tab: "list" })} />
          <div className="space-y-3">
            {lists.length === 0 && empty("No lists yet.")}
            {lists.filter((l) => !l.isCompleted).map((l) => (
              <div key={l.id} className={inner}>
                <div className="flex items-center gap-2">
                  <CompleteTick listId={l.id} />
                  <button type="button" aria-expanded={!closed.includes(l.id)} onClick={() => toggle(l.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-lg font-bold">
                    <ChevronDown size={18} className={closed.includes(l.id) ? "-rotate-90" : ""} />
                    <span className="truncate">{l.name}</span>
                    <span className="text-sm text-stone-400">{tasks.filter((t) => t.listId === l.id && t.status === "Todo").length}</span>
                  </button>
                  <RowMenu name={l.name} onRename={() => setEditing(l.id)} onDelete={() => { void deleteList(l.id); }} />
                </div>
                {!closed.includes(l.id) && <div className="mt-2"><TaskSection listId={l.id} {...filters} quickAdd /></div>}
              </div>
            ))}
          </div>
          <CompletedGroup kind="list" />
        </section>
      </div>

      <section className={`${card} !bg-green-50 dark:!bg-stone-900`}>
        <Heading title="Projects" onAdd={() => onCreateOpen({ tab: "project" })} />
        {projects.length === 0 && empty("No projects yet.")}
        <div className="grid grid-flow-row-dense items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.filter((p) => p.status !== "Done").sort((a, b) => Number(b.isPinned ?? false) - Number(a.isPinned ?? false)).map((p) =>
            openId === p.id ? (
              <div key={p.id} className={`${inner} !border-blue-500 !p-6 md:col-span-2 lg:col-span-3`}>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <CompleteTick projectId={p.id} />
                  <button type="button" aria-expanded onClick={closeProject} className="min-w-0 flex-1 text-left">
                    <span className="block text-2xl font-extrabold">{p.name}</span>
                    <span className="block text-stone-500">{p.description}</span>
                  </button>
                  <RowMenu name={p.name} onRename={() => setEditing(p.id)} onDelete={() => void deleteProject(p.id)} />
                </div>
                <div className="grid items-start gap-6 lg:grid-cols-2">
                  <ProjectControls project={p} onChange={(next) => void updateProject(next)} />
                  <TaskSection projectId={p.id} {...filters} quickAdd />
                </div>
              </div>
            ) : (
              <div key={p.id} className="relative">
              <span className="absolute left-4 top-5 z-10"><CompleteTick projectId={p.id} /></span>
              <button type="button" aria-expanded={false} onClick={() => setOpenId(p.id)} className={`${inner} flex w-full flex-col !p-5 text-left hover:border-blue-300`}>
                <span className="pl-8 text-xl font-extrabold">{p.name}{p.isPinned && <span className="ml-2 text-xs text-blue-600">Pinned</span>}</span>
                <span className="mt-1 line-clamp-3 text-stone-500">{p.description}</span>
                <ProjectSummary project={p} />
              </button>
              </div>
            )
          )}
        </div>
        <CompletedGroup kind="project" />
      </section>

      {list && <ListForm initialName={list.name} onCancel={() => setEditing(null)} onSave={(name) => { void updateList({ ...list, name }); setEditing(null); }} />}
      {editProject && <ProjectForm initialProject={editProject} onCancel={() => setEditing(null)} onSave={(name, description) => { void updateProject({ ...editProject, name, description }); setEditing(null); }} />}
    </div>
  );
}
