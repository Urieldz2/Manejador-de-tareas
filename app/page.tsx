"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import TaskFilter, { type TaskFilterValue } from "@/components/TaskFilter";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";
import TaskStats from "@/components/TaskStats";
import { useTaskManagerTools } from "@/hooks/useTaskManagerTools";
import type { Task, TaskDraft, TaskStatus } from "@/types/task";

async function readResponse<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { message?: string };
  if (!response.ok) throw new Error(data.message || "Ocurrió un error inesperado.");
  return data;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilterValue>("all");
  const [showForm, setShowForm] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      try {
        const response = await fetch("/api/tasks", { cache: "no-store" });
        const data = await readResponse<{ tasks: Task[] }>(response);
        if (!cancelled) setTasks(data.tasks);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar las tareas.");
        }
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    void loadTasks();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTasks = useMemo(
    () => (filter === "all" ? tasks : tasks.filter((task) => task.status === filter)),
    [filter, tasks],
  );

  const createTask = useCallback(async (draft: TaskDraft): Promise<Task | null> => {
    try {
      setError(null);
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const { task } = await readResponse<{ task: Task }>(response);
      setTasks((currentTasks) => [task, ...currentTasks]);
      setShowForm(false);
      return task;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo crear la tarea.");
      return null;
    }
  }, []);

  const editTask = useCallback(async (id: string, draft: TaskDraft): Promise<boolean> => {
    try {
      setError(null);
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const { task } = await readResponse<{ task: Task }>(response);
      setTasks((currentTasks) => currentTasks.map((item) => (item.id === id ? task : item)));
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo actualizar la tarea.");
      return false;
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null);
      const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "No se pudo eliminar la tarea.");
      }
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
      return true;
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo eliminar la tarea.");
      return false;
    }
  }, []);

  const changeStatus = useCallback(async (id: string, status: TaskStatus): Promise<boolean> => {
    try {
      setError(null);
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const { task } = await readResponse<{ task: Task }>(response);
      setTasks((currentTasks) => currentTasks.map((item) => (item.id === id ? task : item)));
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo cambiar el estado.");
      return false;
    }
  }, []);

  useTaskManagerTools({ tasks, createTask, editTask, deleteTask, changeStatus });

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">✓</div>
        <div>
          <p className="eyebrow">Organiza tu día</p>
          <h1>Task Manager</h1>
        </div>
      </header>

      <TaskStats tasks={tasks} />

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Cerrar mensaje">×</button>
        </div>
      )}

      <section className="workspace" aria-label="Gestor de tareas">
        <div className="workspace__topbar">
          <div>
            <p className="section-label">Tareas</p>
            <h2>Todo lo que tienes pendiente</h2>
          </div>
          <button
            className="button button--primary button--new"
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((current) => !current)}
          >
            {showForm ? "Cerrar" : "+ Nueva tarea"}
          </button>
        </div>

        {showForm && (
          <div className="new-task-panel">
            <div className="panel-heading">
              <h2>Nueva tarea</h2>
              <p>El estado inicial será Pendiente.</p>
            </div>
            <TaskForm onSubmit={createTask} onCancel={() => setShowForm(false)} />
          </div>
        )}

        <div className="list-toolbar">
          <TaskFilter value={filter} onChange={setFilter} />
          <span className="result-count">
            {filteredTasks.length} {filteredTasks.length === 1 ? "tarea" : "tareas"}
          </span>
        </div>

        {isLoaded ? (
          <TaskList
            tasks={filteredTasks}
            hasAnyTasks={tasks.length > 0}
            onEdit={editTask}
            onDelete={deleteTask}
            onStatusChange={changeStatus}
          />
        ) : (
          <div className="loading-state" aria-live="polite">Cargando tareas…</div>
        )}
      </section>
    </main>
  );
}
