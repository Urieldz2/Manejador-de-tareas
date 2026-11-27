"use client";

import { useMemo, useState } from "react";
import TaskForm from "@/components/TaskForm";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Task,
  type TaskDraft,
  type TaskStatus,
} from "@/types/task";

type TaskItemProps = {
  task: Task;
  onEdit: (id: string, task: TaskDraft) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onStatusChange: (id: string, status: TaskStatus) => Promise<boolean>;
};

const statusOrder: TaskStatus[] = ["pending", "progress", "completed"];

export default function TaskItem({ task, onEdit, onDelete, onStatusChange }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const initialValues = useMemo(
    () => ({ title: task.title, description: task.description, priority: task.priority }),
    [task.title, task.description, task.priority],
  );

  async function handleEdit(values: TaskDraft) {
    const saved = await onEdit(task.id, values);
    if (saved) setIsEditing(false);
    return saved;
  }

  async function handleStatusChange() {
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
    await onStatusChange(task.id, nextStatus);
  }

  async function handleDelete() {
    if (window.confirm(`¿Eliminar la tarea “${task.title}”?`)) await onDelete(task.id);
  }

  if (isEditing) {
    return (
      <article className="task-card task-card--editing">
        <h3>Editar tarea</h3>
        <TaskForm
          initialValues={initialValues}
          submitLabel="Guardar cambios"
          onSubmit={handleEdit}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className={`task-card task-card--${task.status}`}>
      <div className="task-card__header">
        <div>
          <h3>{task.title}</h3>
          <p className={task.description ? "task-description" : "task-description muted"}>
            {task.description || "Sin descripción"}
          </p>
        </div>
        <span className={`priority priority--${task.priority}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
      </div>

      <div className="task-meta">
        <span className={`status status--${task.status}`}>{STATUS_LABELS[task.status]}</span>
        <span>
          Creada el {new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(task.createdAt))}
        </span>
      </div>

      <div className="task-actions">
        <button className="button button--secondary" type="button" onClick={() => setIsEditing(true)}>
          Editar
        </button>
        <button className="button button--secondary" type="button" onClick={() => void handleStatusChange()}>
          Cambiar estado
        </button>
        <button className="button button--danger" type="button" onClick={() => void handleDelete()}>
          Eliminar
        </button>
      </div>
    </article>
  );
}
