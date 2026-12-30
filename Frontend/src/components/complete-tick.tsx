import { Check } from "lucide-react";
import { useAppData } from "../services/app-data-hooks";

interface Props {
  listId?: string;
  projectId?: string;
}

// Completes everything in a list or project at once, without deleting it.
export default function CompleteTick({ listId, projectId }: Props) {
  const { tasks, projects, updateTask, updateProject } = useAppData();
  const own = tasks.filter((t) => (projectId ? t.projectId === projectId : t.listId === listId));
  const open = own.filter((t) => t.status === "Todo");
  const project = projects.find((p) => p.id === projectId);
  const done = project ? project.status === "Done" : own.length > 0 && open.length === 0;

  async function toggle() {
    if (project && done) return updateProject({ ...project, status: "Active" });
    for (const task of open) await updateTask({ ...task, status: "Completed" });
    if (project) await updateProject({ ...project, status: "Done" });
  }

  return (
    <button
      type="button"
      title={done ? "Completed" : "Complete all"}
      aria-label={project ? "Complete project" : "Complete list"}
      aria-pressed={done}
      disabled={!project && open.length === 0}
      onClick={() => void toggle()}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? "tick-pop border-green-600 bg-green-600 text-white" : "border-stone-400 text-transparent enabled:hover:border-green-600 enabled:hover:text-green-600"}`}
    >
      <Check size={14} />
    </button>
  );
}
