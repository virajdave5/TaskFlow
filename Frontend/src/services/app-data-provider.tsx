
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "../api";
import { AppDataContext } from "./app-data-context";
import type { Project } from "../types/project";
import type { TaskList } from "../types/tasklist";
import type { Task } from "../types/task";

interface ApiTask {
  id: string;
  projectId: string | null;
  taskListId: string | null;
  title: string;
  description: string;
  priority: Task["priority"];
  isCompleted: boolean;
  reminderAt: string | null;
  deadline: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Convert browser-local datetime to UTC before sending to the API.
function toUtcDateTime(value: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

// Convert API UTC datetime into browser-local datetime
// suitable for datetime-local inputs.
function toLocalDateTime(value: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  const pad = (number: number) => String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function mapApiTask(task: ApiTask): Task {
  return {
    id: task.id,
    projectId: task.projectId,
    listId: task.taskListId,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.isCompleted ? "Completed" : "Todo",
    reminder: toLocalDateTime(task.reminderAt),
    deadline: toLocalDateTime(task.deadline),
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

function getTaskRequest(task: Task) {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    projectId: task.projectId,
    taskListId: task.listId,
    reminderAt: toUtcDateTime(task.reminder),
    deadline: toUtcDateTime(task.deadline),
  };
}

export function AppDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const refreshData = useCallback(async () => {
    try {
      const [projectData, listData, taskData] = await Promise.all([
        apiRequest<Project[]>("/api/projects"),
        apiRequest<TaskList[]>("/api/task-lists"),
        apiRequest<ApiTask[]>("/api/tasks"),
      ]);

      setProjects(projectData);
      setLists(listData);
      setTasks(taskData.map(mapApiTask));
    } catch (error) {
      console.error("Failed to load TaskFlow data:", error);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refreshData);
  }, [refreshData]);

  // PROJECTS

  const addProject = async (project: Project): Promise<Project> => {
    try {
      const created = await apiRequest<Project>("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: project.name,
          description: project.description,
          targetDate: project.targetDate || null,
          notes: project.notes ?? "",
          status: project.status || "Active",
          isPinned: project.isPinned ?? false,
        }),
      });

      setProjects((current) => [...current, created]);

      return created;
    } catch (error) {
      console.error("Failed to create project:", error);
      throw error;
    }
  };

  const updateProject = async (updated: Project) => {
    try {
      const saved = await apiRequest<Project>(
        `/api/projects/${updated.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name: updated.name,
            description: updated.description,
          targetDate: updated.targetDate || null,
          notes: updated.notes ?? "",
          status: updated.status || "Active",
          isPinned: updated.isPinned ?? false,
          }),
        }
      );

      setProjects((current) =>
        current.map((item) =>
          item.id === saved.id ? saved : item
        )
      );
    } catch (error) {
      console.error("Failed to update project:", error);
      window.alert("Couldn't save the project. Check that the backend is updated and running.");
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      await apiRequest(`/api/projects/${projectId}`, {
        method: "DELETE",
      });

      setProjects((current) =>
        current.filter((item) => item.id !== projectId)
      );

      setTasks((current) =>
        current.map((task) =>
          task.projectId === projectId
            ? { ...task, projectId: null }
            : task
        )
      );
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  // LISTS

  const addList = async (list: TaskList): Promise<TaskList> => {
    try {
      const created = await apiRequest<TaskList>("/api/task-lists", {
        method: "POST",
        body: JSON.stringify({ name: list.name }),
      });

      setLists((current) => [...current, created]);

      return created;
    } catch (error) {
      console.error("Failed to create list:", error);
      throw error;
    }
  };

  const updateList = async (updated: TaskList) => {
    try {
      const saved = await apiRequest<TaskList>(
        `/api/task-lists/${updated.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ name: updated.name }),
        }
      );

      setLists((current) =>
        current.map((item) =>
          item.id === saved.id ? saved : item
        )
      );
    } catch (error) {
      console.error("Failed to update list:", error);
    }
  };

  const deleteList = async (listId: string) => {
    try {
      await apiRequest(`/api/task-lists/${listId}`, {
        method: "DELETE",
      });

      setLists((current) =>
        current.filter((item) => item.id !== listId)
      );

      setTasks((current) =>
        current.map((task) =>
          task.listId === listId
            ? { ...task, listId: null }
            : task
        )
      );
    } catch (error) {
      console.error("Failed to delete list:", error);
    }
  };

  // TASKS

  const addTask = async (task: Task) => {
    try {
      const created = await apiRequest<ApiTask>("/api/tasks", {
        method: "POST",
        body: JSON.stringify(getTaskRequest(task)),
      });

      setTasks((current) => [
        ...current,
        mapApiTask(created),
      ]);
    } catch (error) {
      console.error("Failed to create task:", error);
      window.alert("Couldn't create the task. Check that the backend is running, then try again.");
    }
  };

  const updateTask = async (updated: Task) => {
    try {
      const existing = tasks.find(
        (task) => task.id === updated.id
      );

      if (!existing) return;

      let saved = await apiRequest<ApiTask>(
        `/api/tasks/${updated.id}`,
        {
          method: "PUT",
          body: JSON.stringify(getTaskRequest(updated)),
        }
      );

      if (existing.status !== updated.status) {
        saved = await apiRequest<ApiTask>(
          `/api/tasks/${updated.id}/complete`,
          { method: "PATCH" }
        );
      }

      const mapped = mapApiTask(saved);

      setTasks((current) =>
        current.map((task) =>
          task.id === mapped.id ? mapped : task
        )
      );
    } catch (error) {
      console.error("Failed to update task:", error);
      window.alert("Couldn't update the task. Check that the backend is running, then try again.");
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await apiRequest(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      setTasks((current) =>
        current.filter((task) => task.id !== taskId)
      );
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        projects,
        lists,
        tasks,
        refreshData,
        addProject,
        updateProject,
        deleteProject,
        addList,
        updateList,
        deleteList,
        addTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
