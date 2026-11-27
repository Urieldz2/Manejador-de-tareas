import type { TaskStatus } from "@/types/task";

export type TaskFilterValue = "all" | TaskStatus;

type TaskFilterProps = {
  value: TaskFilterValue;
  onChange: (filter: TaskFilterValue) => void;
};

const filters: { value: TaskFilterValue; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendientes" },
  { value: "progress", label: "En progreso" },
  { value: "completed", label: "Terminadas" },
];

export default function TaskFilter({ value, onChange }: TaskFilterProps) {
  return (
    <div className="filter-group" aria-label="Filtrar tareas">
      {filters.map((filter) => (
        <button
          className={value === filter.value ? "filter-button active" : "filter-button"}
          key={filter.value}
          type="button"
          aria-pressed={value === filter.value}
          onClick={() => onChange(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
