import { createTask, listTasks } from "@/lib/tasksRepository";
import { parseTaskDraft } from "@/lib/taskValidation";

export const runtime = "nodejs";

export function GET() {
  try {
    return Response.json({ tasks: listTasks() });
  } catch (error) {
    console.error("No se pudieron consultar las tareas", error);
    return Response.json({ message: "No se pudieron cargar las tareas." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const draft = parseTaskDraft(await request.json());
    if (!draft) {
      return Response.json({ message: "Los datos de la tarea no son válidos." }, { status: 400 });
    }

    return Response.json({ task: createTask(draft) }, { status: 201 });
  } catch (error) {
    console.error("No se pudo crear la tarea", error);
    return Response.json({ message: "No se pudo crear la tarea." }, { status: 500 });
  }
}
