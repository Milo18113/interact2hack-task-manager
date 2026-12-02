# ui/pages · mapa de la Oleada 2

Cada pantalla es **un archivo**, ya declarado en `src/ui/routes.tsx`. Cada agente edita **solo** los archivos de su fila: nadie vuelve a tocar `routes.tsx`, `src/app/`, `src/ui/layout/` (salvo lo marcado), `src/ui/components/` ni `src/styles/`. Si un componente compartido necesita un cambio, se avisa en lugar de editarlo.

| Ruta (spec 01 §1) | Archivo | Agente |
| --- | --- | --- |
| `/ingresar` | `auth/LoginPage.tsx` | **E1** |
| `/recuperar` | `auth/RecoverPasswordPage.tsx` | **E1** |
| `/restablecer` | `auth/ResetPasswordPage.tsx` | **E1** |
| `/cuenta` | `account/AccountPage.tsx` | **E1** |
| `/estudiantes` | `students/StudentsPage.tsx` | **E1** |
| `/estudiantes/nuevo` y `/estudiantes/:id/editar` | `students/StudentFormPage.tsx` | **E1** |
| `/tareas/nueva` y `/tareas/:id/editar` | `tasks/TaskFormPage.tsx` | **E2** |
| `/tareas/:id` (admin: botones «Editar» y «Archivar») | `tasks/AdminTaskActions.tsx` | **E2** |
| `/tareas/:id` (estudiante y administrador) | `tasks/TaskDetailPage.tsx` | **E3** |
| `/mis-tareas` | `my-tasks/MyTasksPage.tsx` | **E3 + E5** |
| Campana en el encabezado y estado del Panel de avisos | `layout/BellSlot.tsx`, `layout/StudentNoticesProvider.tsx` | **E3 + E5** |
| `/tablero` | `board/BoardPage.tsx` | **E4** |

**Detalle de tarea compartido (E3 ↔ E2):** `TaskDetailPage` sirve a los dos perfiles. El agente E3 lo escribe completo (estudiante ejecuta; administrador en solo lectura con `readOnly` en las casillas, R12.3). Cuando el perfil es administrador, dibuja `<AdminTaskActions task={task} />`, que escribe el agente E2. La firma `{ task: Task }` es el contrato.

**Textos:** salen de `docs/specs/01-pantallas-y-textos.md`. `ui/copy/common.ts` y `ui/copy/tasks.ts` ya tienen los comunes; **cada agente agrega sus textos en un archivo nuevo** (`ui/copy/auth.ts`, `ui/copy/students.ts`, `ui/copy/taskForm.ts`, `ui/copy/taskDetail.ts`, `ui/copy/notices.ts`, `ui/copy/board.ts`) para no pisarse.

**Hooks y casos de uso:** `useServices()` (`src/app/servicesContext.ts`) da los ports y el reloj; `useAuth()` (`src/app/authContext.ts`) da la sesión y el perfil. Nuevos hooks en `src/ui/hooks/<área>/` y casos de uso en `src/application/use-cases/`, un archivo por cosa.

## Componentes compartidos (`import { … } from '../../components'`)

| Componente | Props principales |
| --- | --- |
| `Button` | `variant` (`primary` · `secondary` · `on-accent` · `danger`), `fullWidth`, `icon`, `disabled` (usa `aria-disabled`, sigue enfocable; pasa `aria-describedby` con el motivo). `type="button"` por defecto. |
| `ButtonLink` | Igual que `Button` pero con `to` (react-router): para navegar. |
| `Field` · `FieldTextarea` · `FieldSelect` | `label`, `optional` («· opcional»), `help`, `error`, y el resto de props nativas del control. Enlazan ayuda y error con `aria-describedby` y `aria-invalid`. |
| `StatusBadge` | `status: TaskStatus`, `onAccent`. |
| `DueSoonBadge` | `minutes`, `onAccent`. «Próxima:» y «n min» son dos partes que no se cortan. |
| `TaskBadges` | `status`, `dueSoonMinutes: number \| null`, `onAccent`. Estado + marca «Próxima». |
| `TaskStrip` | `task`, `now`, `timeZone`, `variant` (`student` · `board`), `to?`. Es un `<a href>` (por defecto `/tareas/:id`); calcula estado, «Próxima», fecha en palabras y avance con el domain. |
| `ChecklistItem` | `number`, `text`, `checked`, `readOnly`, `onChange(checked)`. Nombre accesible «Paso n: texto». |
| `Notice` | `tone` (`lime` · `amber` · `red` · `gray` · `purple`), `icon`, `title?`, `time?`, `role?` (`status` · `alert`), `action?`, `children`. El icono toma el color del borde (D-16). |
| `Dialog` | `open`, `onClose` (Esc), `title`, `children`, `actions`. `<dialog>` nativo: foco atrapado y devuelto, Esc. |
| `ScreenState` | `kind="loading"` (`count?`) · `kind="empty"` (`title?`, `text`, `action?`) · `kind="error"` (`message`, `title?`, `onRetry?`). |
| `PageHeading` | `title`, `actions?`. Es el `<h1>` de la pantalla. |
| `FlashNotice` + `flashState` | Aviso «hecho» tras navegar: `navigate('/tablero', { state: flashState({ text: '…' }) })` y la pantalla destino pinta `<FlashNotice />`. |
| `Icon` | `name` (`play` · `check` · `clock` · `hourglass` · `alert` · `pin` · `people` · `person-off` · `bell` · `archive` · `chevron` · `close` · `plus`), `size`. |

El catálogo visual está en `/__componentes` (solo en desarrollo).

## Cómo correr

```
npm run dev          # VITE_DATA_SOURCE=memory por defecto; datos de demo en src/infrastructure/memory/README.md
```
Si el puerto 5173 está ocupado: `npx vite --port 5188 --strictPort`.
