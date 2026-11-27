import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Task, TaskDraft } from "@/types/task";
import type { TaskChanges } from "@/lib/taskValidation";

type TaskRow = {
  id: string;
  title: string;
  description: string;
  status: Task["status"];
  priority: Task["priority"];
  createdAt: string;
};

const databaseGlobal = globalThis as typeof globalThis & {
  taskManagerDatabase?: DatabaseSync;
};

function openDatabase(): DatabaseSync {
  if (databaseGlobal.taskManagerDatabase) return databaseGlobal.taskManagerDatabase;

  const dataDirectory = join(process.cwd(), "data");
  mkdirSync(dataDirectory, { recursive: true });

  const database = new DatabaseSync(join(dataDirectory, "tasks.db"));
  const schema = readFileSync(join(process.cwd(), "database", "schema.sql"), "utf8");
  database.exec(schema);
  databaseGlobal.taskManagerDatabase = database;

  return database;
}

function getTaskById(id: string): Task | null {
  const row = openDatabase()
    .prepare(
      `SELECT id, title, description, status, priority, created_at AS createdAt
       FROM tasks
       WHERE id = ?`,
    )
    .get(id) as TaskRow | undefined;

  return row ?? null;
}

export function listTasks(): Task[] {
  return openDatabase()
    .prepare(
      `SELECT id, title, description, status, priority, created_at AS createdAt
       FROM tasks
       ORDER BY created_at DESC`,
    )
    .all() as TaskRow[];
}

export function createTask(draft: TaskDraft): Task {
  const task: Task = {
    id: randomUUID(),
    ...draft,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  openDatabase()
    .prepare(
      `INSERT INTO tasks (id, title, description, status, priority, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      task.id,
      task.title,
      task.description,
      task.status,
      task.priority,
      task.createdAt,
    );

  return task;
}

export function updateTask(id: string, changes: TaskChanges): Task | null {
  const current = getTaskById(id);
  if (!current) return null;

  const updated: Task = { ...current, ...changes };

  openDatabase()
    .prepare(
      `UPDATE tasks
       SET title = ?, description = ?, status = ?, priority = ?
       WHERE id = ?`,
    )
    .run(updated.title, updated.description, updated.status, updated.priority, id);

  return updated;
}

export function deleteTask(id: string): boolean {
  const result = openDatabase().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return result.changes > 0;
}
