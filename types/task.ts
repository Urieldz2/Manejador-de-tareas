export type TaskStatus = "pending" | "progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
};

export type TaskDraft = Pick<Task, "title" | "description" | "priority">;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pendiente",
  progress: "En progreso",
  completed: "Terminada",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
};
