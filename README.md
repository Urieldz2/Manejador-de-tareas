# Task Manager

Aplicación Next.js + TypeScript para crear, editar, eliminar, filtrar y cambiar el estado de tareas. Los datos se guardan en una base SQLite local.

## Ubicación del proyecto

```text
C:\Users\uriel\Documents\Codex\2026-09-29\quiero-que-construyas-una-aplicaci-n
```

## Ejecutar localmente

Requiere Node.js 24 o posterior porque utiliza el módulo SQLite integrado de Node.

```bash
npm install
npm run dev
```

Abre `http://localhost:3000` en el navegador.

## Estructura principal

```text
app/
  api/tasks/route.ts          GET y POST de tareas
  api/tasks/[id]/route.ts     PATCH y DELETE de una tarea
  globals.css                 diseño y paleta de colores
  layout.tsx                  metadatos y estructura HTML
  page.tsx                    estado e interfaz principal

components/
  TaskFilter.tsx              filtros por estado
  TaskForm.tsx                formulario de creación y edición
  TaskItem.tsx                tarjeta y acciones de una tarea
  TaskList.tsx                listado y estado vacío
  TaskStats.tsx               estadísticas superiores

database/
  schema.sql                  tabla, restricciones e índice SQLite

data/
  tasks.db                    base de datos generada al ejecutar la app

lib/
  tasksRepository.ts          consultas SQL y conexión SQLite
  taskValidation.ts           validación de datos de entrada

hooks/
  useTaskManagerTools.ts      acciones estructuradas del gestor

types/
  task.ts                     tipos Task, estados y prioridades
```

`data/tasks.db` se crea automáticamente en la primera consulta. Está ignorado por Git para no subir datos locales.

## Verificaciones

```bash
npm run typecheck
npm run build
```
