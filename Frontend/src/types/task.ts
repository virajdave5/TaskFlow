
export type TaskPriority = "No Priority" | "Low" | "Medium" | "High";
export type TaskStatus = "Todo" | "Completed";

export interface Task {
  id: string;
  projectId: string | null;
  listId: string | null;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  reminder: string | null;
  deadline: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
