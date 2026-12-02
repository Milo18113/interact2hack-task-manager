import { checkConfirmation } from '../../domain';
import type { Task } from '../../domain';
import { AppError } from '../errors';
import type { TaskRepository } from '../ports';

/**
 * Confirmar la ejecución (R11). Valida en el domain antes de llamar a la base para no hacer
 * un viaje que ya sabemos que va a fallar; la RPC igual vuelve a validar, porque otro
 * responsable pudo desmarcar un paso mientras tanto (AC-E3-26).
 */
export async function confirmTask(tasks: TaskRepository, task: Task): Promise<Task> {
  const check = checkConfirmation(task);
  if (!check.canConfirm) {
    if (check.reason === 'missing_steps') throw new AppError('pasos_incompletos');
    if (check.reason === 'already_confirmed') throw new AppError('ya_confirmada');
    throw new AppError('tarea_archivada');
  }
  return tasks.confirm(task.id);
}
