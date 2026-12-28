import { createContext } from "react";
import type { Project } from "../types/project";
import type { TaskList } from "../types/tasklist";
import type { Task } from "../types/task";

export interface AppDataContextType {
  projects: Project[];
  lists: TaskList[];
  tasks: Task[];
  refreshData: () => Promise<void>;

  addProject: (project: Project) => Promise<Project>;
  updateProject: (project: Project) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;

  addList: (list: TaskList) => Promise<TaskList>;
  updateList: (list: TaskList) => Promise<void>;
  deleteList: (listId: string) => Promise<void>;

  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
}

export const AppDataContext =
  createContext<AppDataContextType | null>(null);
