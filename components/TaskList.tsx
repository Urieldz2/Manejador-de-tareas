import TaskItem from "@/components/TaskItem";
import type { Task, TaskDraft, TaskStatus } from "@/types/task";

type TaskListProps = {
  tasks: Task[];
  hasAnyTasks: boolean;
  onEdit: (id: string, task: TaskDraft) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onStatusChange: (id: string, status: TaskStatus) => Promise<boolean>;
};

export default function TaskList({
  tasks,
  hasAnyTasks,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon" aria-hidden="true">✓</div>
        <h2>{hasAnyTasks ? "No hay tareas en este estado" : "Tu lista está lista"}</h2>
        <p>
          {hasAnyTasks
            ? "Prueba con otro filtro para ver tus tareas."
            : "Crea tu primera tarea para empezar a organizarte."}
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}
