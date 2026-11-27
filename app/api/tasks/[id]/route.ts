import { deleteTask, updateTask } from "@/lib/tasksRepository";
import { parseTaskChanges } from "@/lib/taskValidation";

export const runtime = "nodejs";

type TaskRouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: TaskRouteContext) {
  try {
    const { id } = await params;
    const changes = parseTaskChanges(await request.json());
    if (!changes) {
      return Response.json({ message: "Los cambios no son válidos." }, { status: 400 });
    }

    const task = updateTask(id, changes);
    if (!task) return Response.json({ message: "Tarea no encontrada." }, { status: 404 });

    return Response.json({ task });
  } catch (error) {
    console.error("No se pudo actualizar la tarea", error);
    return Response.json({ message: "No se pudo actualizar la tarea." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: TaskRouteContext) {
  try {
    const { id } = await params;
    if (!deleteTask(id)) {
      return Response.json({ message: "Tarea no encontrada." }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("No se pudo eliminar la tarea", error);
    return Response.json({ message: "No se pudo eliminar la tarea." }, { status: 500 });
  }
}
