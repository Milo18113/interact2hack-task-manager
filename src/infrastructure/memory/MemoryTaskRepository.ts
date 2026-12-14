import { AppError } from '../../application/errors';
import type { Clock, TaskInput, TaskRepository } from '../../application/ports';
import { computeStatus, type StepChange, type Task } from '../../domain';
import { MAX_TASK_DESCRIPTION_LENGTH, taskDescriptionLength } from '../../domain/task/description';
import { newId, requireRole, requireUser } from './access';
import { toTask } from './mappers';
import { addNotice } from './notices';
import type { DemoState, StoredStep, StoredTask } from './state';
import type { DemoStore } from './store';

const isVisible = (task: StoredTask): boolean => task.archivedAt === null;

/** Lo que valida `guardar_tarea` en la base (spec 00 §4): campos, pasos y responsables. */
function validateInput(state: DemoState, input: TaskInput, validateSteps: boolean) {
  const title = input.title.trim();
  const place = input.place.trim();
  if (!title || !place || Number.isNaN(input.dueAt.getTime())) {
    throw new AppError('desconocido', 'Título, fecha y lugar son obligatorios (R6.2).');
  }
  if (validateSteps) {
    if (input.steps.length === 0) throw new AppError('sin_pasos'); // R6.2, D-22
    if (input.steps.some((step) => !step.text.trim())) {
      throw new AppError('desconocido', 'Un paso no puede estar vacío.');
    }
  }
  const assigneeIds = [...new Set(input.assigneeIds)];
  // R7.1: solo estudiantes activos pueden ser responsables (el trigger de `responsables`).
  for (const id of assigneeIds) {
    const candidate = state.users.find((user) => user.id === id);
    if (!candidate || candidate.role !== 'student' || !candidate.active) {
      throw new AppError('no_autorizado', 'Solo estudiantes activos pueden ser responsables.');
    }
  }
  if (input.description !== undefined && taskDescriptionLength(input.description) > MAX_TASK_DESCRIPTION_LENGTH) {
    throw new AppError('descripcion_larga');
  }
  return { title, place, description: input.description?.trim(), dueAt: input.dueAt, assigneeIds };
}

function newStep(order: number, text: string): StoredStep {
  return { id: newId('p'), order, text: text.trim(), checked: false, checkedBy: null, checkedAt: null };
}

export class MemoryTaskRepository implements TaskRepository {
  constructor(
    private readonly store: DemoStore,
    private readonly clock: Clock,
  ) {}

  async listForBoard(): Promise<Task[]> {
    const state = this.store.read();
    requireRole(state, 'admin'); // R19.1: solo los administradores ven el tablero
    return state.tasks.filter(isVisible).map((task) => toTask(state, task)); // R17.2, R19.2
  }

  async listMine(): Promise<Task[]> {
    const state = this.store.read();
    const me = requireUser(state);
    if (me.role !== 'student') return [];
    return state.tasks
      .filter((task) => isVisible(task) && task.assigneeIds.includes(me.id)) // R18.1
      .map((task) => toTask(state, task));
  }

  async getById(id: string): Promise<Task | null> {
    const state = this.store.read();
    const me = requireUser(state);
    const task = state.tasks.find((candidate) => candidate.id === id);
    // Lo que RLS no devuelve se ve como «no existe» (AC-E2-17, AC-E3-01).
    if (!task || !isVisible(task)) return null;
    if (me.role === 'student' && !task.assigneeIds.includes(me.id)) return null;
    return toTask(state, task);
  }

  async create(input: TaskInput): Promise<string> {
    const now = this.clock.now();
    return this.store.write((state) => {
      requireRole(state, 'admin'); // R6.5
      const clean = validateInput(state, input, true);
      const id = newId('t');
      state.tasks.push({
        id,
        title: clean.title,
        dueAt: clean.dueAt.toISOString(),
        place: clean.place,
        description: clean.description ?? '',
        notes: '',
        steps: input.steps.map((step, index) => newStep(index + 1, step.text)),
        assigneeIds: clean.assigneeIds,
        confirmedBy: null,
        confirmedAt: null,
        archivedAt: null,
      });
      for (const studentId of clean.assigneeIds) {
        addNotice(state, now, studentId, id, 'assigned', {
          title: clean.title,
          place: clean.place,
          dueAt: clean.dueAt.toISOString(),
        }); // R23.1
      }
      return id;
    });
  }

  async update(id: string, input: TaskInput): Promise<void> {
    const now = this.clock.now();
    this.store.write((state) => {
      requireRole(state, 'admin');
      const task = state.tasks.find((candidate) => candidate.id === id);
      if (!task || !isVisible(task)) throw new AppError('no_encontrada');

      const status = computeStatus(toTask(state, task), now);
      const completed = status === 'completed';
      const inProgress = status === 'in_progress';
      if (inProgress && (input.title !== task.title || input.steps.length !== task.steps.length
        || task.steps.some((step, index) =>
          step.id !== input.steps[index]?.id || step.text !== input.steps[index]?.text))) {
        throw new AppError('tarea_en_ejecucion');
      }
      // Una tarea completada no cambia sus pasos (spec 00 §4, R14.2): ni se validan ni se tocan.
      const clean = validateInput(state, input, !completed && !inProgress);

      const previousAssignees = new Set(task.assigneeIds);
      const timeChanged = new Date(task.dueAt).getTime() !== clean.dueAt.getTime();
      const placeChanged = task.place !== clean.place;

      if (!completed && !inProgress) {
        const existing = new Map(task.steps.map((step) => [step.id, step]));
        // El avance se conserva por id (R14.2); un paso sin id es nuevo y nace sin marcar.
        task.steps = input.steps.map((step, index) => {
          const kept = step.id === undefined ? undefined : existing.get(step.id);
          return kept ? { ...kept, order: index + 1, text: step.text.trim() } : newStep(index + 1, step.text);
        });
      }
      if (!inProgress) task.title = clean.title;
      if (clean.description !== undefined) task.description = clean.description;
      task.dueAt = clean.dueAt.toISOString();
      task.place = clean.place;
      task.assigneeIds = clean.assigneeIds;

      const snapshot = { title: clean.title, place: clean.place, dueAt: task.dueAt };
      for (const studentId of clean.assigneeIds) {
        if (!previousAssignees.has(studentId)) {
          // Decisión de spec: agregar a alguien a una tarea ya completada no genera aviso (no hay nada que hacer).
          if (!completed) addNotice(state, now, studentId, id, 'assigned', snapshot); // R23.1
        } else if (timeChanged || placeChanged) {
          // R25.2: solo cambiar hora o lugar avisa; cambiar el título, no.
          const changedField = timeChanged && placeChanged ? 'both' : timeChanged ? 'time' : 'place';
          addNotice(state, now, studentId, id, 'time_or_place_changed', { ...snapshot, changedField });
        }
      }
      for (const studentId of previousAssignees) {
        if (!clean.assigneeIds.includes(studentId)) {
          addNotice(state, now, studentId, id, 'removed', { title: clean.title }); // R25.3
        }
      }
    });
  }

  async reopen(id: string, confirmedAt: Date): Promise<void> {
    const now = this.clock.now();
    this.store.write((state) => {
      const admin = requireRole(state, 'admin');
      const task = state.tasks.find((candidate) => candidate.id === id);
      if (!task || !isVisible(task)) throw new AppError('no_encontrada');

      const confirmation = toTask(state, task).confirmation;
      if (!confirmation || confirmation.at.getTime() !== confirmedAt.getTime()) {
        throw new AppError('confirmacion_cambio');
      }

      task.reopenings ??= [];
      task.reopenings.unshift({
        id: newId('reopening'),
        confirmedBy: confirmation.by,
        confirmedAt: confirmation.at.toISOString(),
        reopenedBy: { id: admin.id, name: admin.name },
        reopenedAt: now.toISOString(),
      });
      task.confirmedBy = null;
      task.confirmedAt = null;
      for (const step of task.steps) {
        step.checked = false;
        step.checkedBy = null;
        step.checkedAt = null;
      }
      for (const studentId of task.assigneeIds) {
        if (state.users.some((user) => user.id === studentId && user.active)) {
          addNotice(state, now, studentId, id, 'reopened', { title: task.title });
        }
      }
    });
  }

  async archive(id: string): Promise<void> {
    const now = this.clock.now();
    this.store.write((state) => {
      requireRole(state, 'admin');
      const task = state.tasks.find((candidate) => candidate.id === id);
      if (!task || !isVisible(task)) throw new AppError('no_encontrada');
      task.archivedAt = now.toISOString(); // R17.1: irreversible, y la tarea se conserva
      for (const studentId of task.assigneeIds) {
        addNotice(state, now, studentId, id, 'archived', { title: task.title }); // R25.4
      }
    });
  }

  async saveProgress(id: string, changes: StepChange[], notes: string | null): Promise<Task> {
    const now = this.clock.now();
    return this.store.write((state) => {
      const me = requireUser(state);
      const task = state.tasks.find((candidate) => candidate.id === id);
      if (!task) throw new AppError('no_encontrada');
      // R12.3: solo un responsable guarda; un administrador o un estudiante ajeno no.
      if (me.role !== 'student' || !task.assigneeIds.includes(me.id)) throw new AppError('no_autorizado');
      if (task.archivedAt !== null) throw new AppError('tarea_archivada');
      if (task.confirmedAt !== null) throw new AppError('ya_confirmada');

      // Solo los pasos que el usuario cambió (R10): si Ana y Luis guardan a la vez, ninguno
      // desmarca lo que marcó el otro.
      for (const change of changes) {
        const step = task.steps.find((candidate) => candidate.id === change.stepId);
        if (!step || step.checked === change.checked) continue;
        step.checked = change.checked;
        step.checkedBy = change.checked ? me.id : null;
        step.checkedAt = change.checked ? now.toISOString() : null;
      }
      if (notes !== null) task.notes = notes; // R13.2: un solo campo, compartido
      return toTask(state, task);
    });
  }

  async confirm(id: string): Promise<Task> {
    const now = this.clock.now();
    return this.store.write((state) => {
      const me = requireUser(state);
      const task = state.tasks.find((candidate) => candidate.id === id);
      if (!task) throw new AppError('no_encontrada');
      if (me.role !== 'student' || !task.assigneeIds.includes(me.id)) throw new AppError('no_autorizado'); // R11.2
      if (task.archivedAt !== null) throw new AppError('tarea_archivada');
      if (task.confirmedAt !== null) throw new AppError('ya_confirmada'); // R11.3
      if (task.steps.some((step) => !step.checked)) throw new AppError('pasos_incompletos'); // R11.1

      task.confirmedBy = me.id;
      task.confirmedAt = now.toISOString(); // R11.4: quién y cuándo
      for (const studentId of task.assigneeIds) {
        if (studentId !== me.id) {
          addNotice(state, now, studentId, id, 'completed_by_other', {
            title: task.title,
            actorName: me.name,
          }); // R25.1
        }
      }
      return toTask(state, task);
    });
  }
}
