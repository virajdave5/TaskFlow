
import { useState, type ReactNode } from "react";
import { TaskContext } from "./task-context";
import type { Task } from "../types/task";

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = (task: Task) => {
    setTasks((current) => [...current, task]);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((current) =>
      current.filter((task) => task.id !== taskId)
    );
  };

  return (
    <TaskContext.Provider
      value={{ tasks, addTask, updateTask, deleteTask }}
    >
      {children}
    </TaskContext.Provider>
  );
}
