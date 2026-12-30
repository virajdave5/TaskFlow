import { Check } from "lucide-react";
import { useAppData } from "../services/app-data-hooks";

interface Props {
  listId?: string;
  projectId?: string;
}

// Completes everything in a list or project at once, without deleting it.
export default function CompleteTick({ listId, projectId }: Props) {
  const { tasks, lists, projects, updateTask, updateList, updateProject } = useAppData();
  const own = tasks.filter((t) => (projectId ? t.projectId === projectId : t.listId === listId));
  const project = projects.find((p) => p.id === projectId);
  const list = lists.find((l) => l.id === listId);
  const done = project ? project.status === "Done" : !!list?.isCompleted;

  // Ticking completes everything inside; unticking brings it all back.
  async function toggle() {
    const status = done ? "Todo" : "Completed";
    for (const task of own.filter((t) => t.status !== status)) {
      await updateTask({ ...task, status });
    }
    if (project) await updateProject({ ...project, status: done ? "Active" : "Done" });
    else if (list) await updateList({ ...list, isCompleted: !done });
  }

  return (
    <button
      type="button"
      title={done ? "Completed" : "Complete all"}
      aria-label={project ? "Complete project" : "Complete list"}
      aria-pressed={done}
      onClick={() => void toggle()}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? "tick-pop border-green-600 bg-green-600 text-white" : "border-stone-400 text-transparent hover:border-green-600 hover:text-green-600"}`}
    >
      <Check size={14} />
    </button>
  );
}
