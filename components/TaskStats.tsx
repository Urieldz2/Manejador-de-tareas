import type { Task } from "@/types/task";

type TaskStatsProps = {
  tasks: Task[];
};

export default function TaskStats({ tasks }: TaskStatsProps) {
  const pending = tasks.filter((task) => task.status === "pending").length;
  const completed = tasks.filter((task) => task.status === "completed").length;

  const stats = [
    { label: "Total", value: tasks.length, tone: "total" },
    { label: "Pendientes", value: pending, tone: "pending" },
    { label: "Terminadas", value: completed, tone: "completed" },
  ];

  return (
    <section className="stats-grid" aria-label="Resumen de tareas">
      {stats.map((stat) => (
        <article className={`stat-card stat-card--${stat.tone}`} key={stat.label}>
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
        </article>
      ))}
    </section>
  );
}
