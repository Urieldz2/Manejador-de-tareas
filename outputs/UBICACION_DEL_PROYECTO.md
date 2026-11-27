# Ubicación del proyecto Task Manager

## Carpeta principal

```text
C:\Users\uriel\Documents\Codex\2026-09-29\quiero-que-construyas-una-aplicaci-n
```

Todo el código fuente, la configuración y la base de datos local están dentro de esa carpeta.

## Archivos principales

| Ruta | Contenido |
| --- | --- |
| `app/page.tsx` | Interfaz principal y llamadas a la API |
| `app/globals.css` | Diseño responsive y paleta de colores |
| `app/layout.tsx` | Estructura HTML y metadatos |
| `app/api/tasks/route.ts` | Consultar y crear tareas |
| `app/api/tasks/[id]/route.ts` | Editar, cambiar estado y eliminar tareas |
| `components/TaskForm.tsx` | Formulario de tareas |
| `components/TaskList.tsx` | Lista de tareas |
| `components/TaskItem.tsx` | Tarjeta individual y acciones |
| `components/TaskStats.tsx` | Estadísticas |
| `components/TaskFilter.tsx` | Filtros por estado |
| `types/task.ts` | Modelo TypeScript de una tarea |
| `lib/tasksRepository.ts` | Conexión y consultas SQLite |
| `lib/taskValidation.ts` | Validación de datos recibidos |
| `database/schema.sql` | Tabla, restricciones e índice SQL |
| `data/tasks.db` | Base SQLite local generada al ejecutar la app |
| `README.md` | Guía para ejecutar y comprender el proyecto |
| `package.json` | Dependencias y comandos disponibles |

## Ejecutar

Desde la carpeta principal:

```bash
npm install
npm run dev
```

Después abre `http://localhost:3000`.

## Base de datos

SQLite crea automáticamente este archivo:

```text
C:\Users\uriel\Documents\Codex\2026-09-29\quiero-que-construyas-una-aplicaci-n\data\tasks.db
```

El archivo contiene los datos. La estructura legible de la base está en `database/schema.sql` y las consultas están en `lib/tasksRepository.ts`.
