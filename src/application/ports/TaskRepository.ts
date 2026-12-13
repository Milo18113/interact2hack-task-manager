import type { StepChange, Task } from '../../domain';

/**
 * Port de tareas (E2, E3, E4; spec 00 §3–§5). Contrato front ↔ back: lo implementa Juanda
 * sobre las tablas `tareas`, `pasos`, `responsables` y las RPC. La base solo devuelve lo que
 * RLS permite: el estudiante, sus tareas; el administrador, todas las no archivadas.
 */
export interface TaskStepInput {
  /** id del paso existente al editar; ausente para un paso nuevo. */
  id?: string;
  text: string;
}

export interface TaskInput {
  title: string;
  dueAt: Date;
  place: string;
  /** Ausente conserva la descripción en una edición; una cadena vacía la elimina. */
  description?: string;
  /** Al menos uno (R6.2); la RPC `guardar_tarea` lo vuelve a validar (`sin_pasos`). */
  steps: TaskStepInput[];
  /** ids de estudiantes activos; puede ir vacío (R6.1, R7.1). */
  assigneeIds: string[];
}

export interface TaskRepository {
  /** Todas las tareas no archivadas, para el tablero del administrador (R19.2). */
  listForBoard(): Promise<Task[]>;
  /** Tareas no archivadas donde el estudiante con sesión es responsable (R18.1). */
  listMine(): Promise<Task[]>;
  /** Una tarea visible para el usuario, o null si no existe o RLS no la devuelve. */
  getById(id: string): Promise<Task | null>;
  /** Crea la tarea con pasos y responsables en una transacción (`guardar_tarea`). Devuelve el id. */
  create(input: TaskInput, requestId?: string): Promise<string>;
  /** Edita o reagenda (R14); en una Completada no cambia los pasos. */
  update(id: string, input: TaskInput, original?: Task): Promise<void>;
  /** Archiva la tarea; es irreversible (R17.1). */
  reopen(id: string, confirmedAt: Date): Promise<void>;
  archive(id: string): Promise<void>;
  /** Guarda solo los cambios (R10, R12.1). null conserva las observaciones; '' las borra. */
  saveProgress(id: string, changes: StepChange[], notes: string | null): Promise<Task>;
  /** Confirma la ejecución (`confirmar_tarea`, R11). Lanza `pasos_incompletos` o `ya_confirmada`. */
  confirm(id: string): Promise<Task>;
}
