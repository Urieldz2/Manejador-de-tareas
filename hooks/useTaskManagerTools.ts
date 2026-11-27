"use client";

import { useEffect, useRef } from "react";
import type { Task, TaskDraft, TaskPriority, TaskStatus } from "@/types/task";

type ToolDefinition = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
  execute: (input: unknown) => unknown | Promise<unknown>;
};

declare global {
  interface Document {
    modelContext?: {
      registerTool: (
        tool: ToolDefinition,
        options?: { signal?: AbortSignal },
      ) => void | Promise<void>;
    };
  }
}

type TaskManagerToolsOptions = {
  tasks: Task[];
  createTask: (draft: TaskDraft) => Promise<Task | null>;
  editTask: (id: string, draft: TaskDraft) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  changeStatus: (id: string, status: TaskStatus) => Promise<boolean>;
};

const priorities: TaskPriority[] = ["low", "medium", "high"];
const statuses: TaskStatus[] = ["pending", "progress", "completed"];

function asRecord(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Los datos enviados no son válidos.");
  }
  return input as Record<string, unknown>;
}

function afterRender(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

export function useTaskManagerTools({
  tasks,
  createTask,
  editTask,
  deleteTask,
  changeStatus,
}: TaskManagerToolsOptions) {
  const tasksRef = useRef(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    const context = document.modelContext;
    if (!context?.registerTool) return;

    const lifecycle = new AbortController();
    const register = (tool: ToolDefinition) => {
      void Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => undefined);
    };

    register({
      name: "list_tasks",
      title: "Listar tareas",
      description: "Devuelve las tareas actuales del gestor.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: () => ({ tasks: tasksRef.current }),
    });

    register({
      name: "create_task",
      title: "Crear tarea",
      description: "Crea una tarea pendiente con título, descripción y prioridad.",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string", minLength: 1, maxLength: 120 },
          description: { type: "string", maxLength: 500 },
          priority: { type: "string", enum: priorities },
        },
        required: ["title", "description", "priority"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute(input) {
        const values = asRecord(input);
        if (
          typeof values.title !== "string" ||
          !values.title.trim() ||
          typeof values.description !== "string" ||
          !priorities.includes(values.priority as TaskPriority)
        ) {
          throw new Error("Título, descripción o prioridad no válidos.");
        }

        const task = await createTask({
          title: values.title.trim(),
          description: values.description.trim(),
          priority: values.priority as TaskPriority,
        });
        if (!task) throw new Error("No se pudo crear la tarea.");
        await afterRender();
        return { task };
      },
    });

    register({
      name: "update_task",
      title: "Actualizar tarea",
      description: "Actualiza el contenido, prioridad o estado de una tarea existente.",
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1 },
          title: { type: "string", minLength: 1, maxLength: 120 },
          description: { type: "string", maxLength: 500 },
          priority: { type: "string", enum: priorities },
          status: { type: "string", enum: statuses },
        },
        required: ["id"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute(input) {
        const values = asRecord(input);
        if (typeof values.id !== "string") throw new Error("El identificador no es válido.");
        const task = tasksRef.current.find((item) => item.id === values.id);
        if (!task) throw new Error("No se encontró la tarea.");

        const priority = values.priority ?? task.priority;
        const status = values.status ?? task.status;
        const title = values.title ?? task.title;
        const description = values.description ?? task.description;

        if (
          typeof title !== "string" ||
          !title.trim() ||
          typeof description !== "string" ||
          !priorities.includes(priority as TaskPriority) ||
          !statuses.includes(status as TaskStatus)
        ) {
          throw new Error("Los cambios no son válidos.");
        }

        const edited = await editTask(task.id, {
          title: title.trim(),
          description: description.trim(),
          priority: priority as TaskPriority,
        });
        const statusChanged =
          status === task.status ? true : await changeStatus(task.id, status as TaskStatus);
        if (!edited || !statusChanged) throw new Error("No se pudo actualizar la tarea.");
        await afterRender();
        return { id: task.id, updated: true };
      },
    });

    register({
      name: "delete_task",
      title: "Eliminar tarea",
      description: "Elimina una tarea existente por su identificador.",
      inputSchema: {
        type: "object",
        properties: { id: { type: "string", minLength: 1 } },
        required: ["id"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute(input) {
        const values = asRecord(input);
        if (
          typeof values.id !== "string" ||
          !tasksRef.current.some((task) => task.id === values.id)
        ) {
          throw new Error("No se encontró la tarea.");
        }

        if (!(await deleteTask(values.id))) throw new Error("No se pudo eliminar la tarea.");
        await afterRender();
        return { id: values.id, deleted: true };
      },
    });

    return () => lifecycle.abort();
  }, [changeStatus, createTask, deleteTask, editTask]);
}
