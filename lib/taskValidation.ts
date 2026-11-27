import type { TaskDraft, TaskPriority, TaskStatus } from "@/types/task";

const priorities: TaskPriority[] = ["low", "medium", "high"];
const statuses: TaskStatus[] = ["pending", "progress", "completed"];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function parseTaskDraft(value: unknown): TaskDraft | null {
  const input = asRecord(value);
  if (!input) return null;

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const priority = input.priority as TaskPriority;

  if (
    !title ||
    title.length > 120 ||
    description.length > 500 ||
    !priorities.includes(priority)
  ) {
    return null;
  }

  return { title, description, priority };
}

export type TaskChanges = Partial<TaskDraft> & { status?: TaskStatus };

export function parseTaskChanges(value: unknown): TaskChanges | null {
  const input = asRecord(value);
  if (!input) return null;

  const changes: TaskChanges = {};

  if (input.title !== undefined) {
    if (typeof input.title !== "string" || !input.title.trim() || input.title.trim().length > 120) {
      return null;
    }
    changes.title = input.title.trim();
  }

  if (input.description !== undefined) {
    if (typeof input.description !== "string" || input.description.trim().length > 500) return null;
    changes.description = input.description.trim();
  }

  if (input.priority !== undefined) {
    if (!priorities.includes(input.priority as TaskPriority)) return null;
    changes.priority = input.priority as TaskPriority;
  }

  if (input.status !== undefined) {
    if (!statuses.includes(input.status as TaskStatus)) return null;
    changes.status = input.status as TaskStatus;
  }

  return Object.keys(changes).length > 0 ? changes : null;
}
