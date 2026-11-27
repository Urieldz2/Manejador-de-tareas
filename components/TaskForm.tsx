"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import type { TaskDraft, TaskPriority } from "@/types/task";

const EMPTY_TASK: TaskDraft = {
  title: "",
  description: "",
  priority: "medium",
};

type TaskFormProps = {
  initialValues?: TaskDraft;
  submitLabel?: string;
  onSubmit: (task: TaskDraft) => unknown | Promise<unknown>;
  onCancel?: () => void;
};

export default function TaskForm({
  initialValues = EMPTY_TASK,
  submitLabel = "Crear tarea",
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskDraft>(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formId = useId();

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = values.title.trim();

    if (!title) return;

    setIsSubmitting(true);
    const result = await onSubmit({
      title,
      description: values.description.trim(),
      priority: values.priority,
    });
    setIsSubmitting(false);

    if (result !== false && result !== null && !onCancel) setValues(EMPTY_TASK);
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="field field--wide">
        <label htmlFor={`${formId}-title`}>Título</label>
        <input
          id={`${formId}-title`}
          type="text"
          maxLength={120}
          required
          placeholder="Ej. Preparar presentación"
          value={values.title}
          onChange={(event) => setValues({ ...values, title: event.target.value })}
        />
      </div>

      <div className="field field--wide">
        <label htmlFor={`${formId}-description`}>Descripción</label>
        <textarea
          id={`${formId}-description`}
          maxLength={500}
          rows={3}
          placeholder="Añade los detalles importantes"
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor={`${formId}-priority`}>Prioridad</label>
        <select
          id={`${formId}-priority`}
          value={values.priority}
          onChange={(event) =>
            setValues({ ...values, priority: event.target.value as TaskPriority })
          }
        >
          <option value="low">Baja</option>
          <option value="medium">Media</option>
          <option value="high">Alta</option>
        </select>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button className="button button--ghost" type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </button>
        )}
        <button className="button button--primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
