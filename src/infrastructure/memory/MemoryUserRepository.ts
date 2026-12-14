import { AppError } from '../../application/errors';
import type { NewStudentInput, StudentInput, UserRepository } from '../../application/ports';
import type { UserProfile } from '../../domain';
import { MIN_PASSWORD_LENGTH, findUserByEmail, newId, normalizeEmail, requireRole, requireUser } from './access';
import { toProfile } from './mappers';
import type { DemoState } from './state';
import type { DemoStore } from './store';

function validateStudentInput(input: StudentInput): void {
  if (!input.name.trim() || !input.email.trim() || !input.phone.trim()) {
    throw new AppError('desconocido', 'Nombre, correo y teléfono son obligatorios (R4.1).');
  }
}

/** R4.3: dos usuarios no pueden tener el mismo correo, sin distinguir mayúsculas; `exceptId` para editar. */
function assertEmailFree(state: DemoState, email: string, exceptId?: string): void {
  const existing = findUserByEmail(state, email);
  if (existing && existing.id !== exceptId) throw new AppError('correo_repetido');
}

export class MemoryUserRepository implements UserRepository {
  constructor(private readonly store: DemoStore) {}

  async getCurrentProfile(): Promise<UserProfile | null> {
    const state = this.store.read();
    const user = state.users.find((candidate) => candidate.id === state.sessionUserId);
    return user ? toProfile(user) : null;
  }

  async listStudents(options: { activeOnly: boolean }): Promise<UserProfile[]> {
    const state = this.store.read();
    const me = requireUser(state);
    let visibleIds: Set<string> | null = null;
    if (me.role === 'student') {
      // R18.4: un estudiante solo ve a los co-responsables de sus tareas (más a sí mismo).
      visibleIds = new Set([me.id]);
      for (const task of state.tasks) {
        if (task.archivedAt === null && task.assigneeIds.includes(me.id)) {
          task.assigneeIds.forEach((id) => visibleIds?.add(id));
        }
      }
    }
    return state.users
      .filter((user) => user.role === 'student')
      .filter((user) => (visibleIds ? visibleIds.has(user.id) : true))
      .filter((user) => (options.activeOnly ? user.active : true))
      .map(toProfile)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  async createStudent(input: NewStudentInput): Promise<string> {
    return this.store.write((state) => {
      requireRole(state, 'admin'); // R3.2: solo un administrador crea estudiantes
      validateStudentInput(input);
      if (input.initialPassword.length < MIN_PASSWORD_LENGTH) {
        throw new AppError('desconocido', 'La contraseña necesita al menos 8 caracteres.');
      }
      assertEmailFree(state, input.email);
      const id = newId('u');
      state.users.push({
        id,
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        phone: input.phone.trim(),
        role: 'student',
        active: true,
        password: input.initialPassword,
      });
      return id;
    });
  }

  async updateStudent(id: string, input: StudentInput): Promise<void> {
    this.store.write((state) => {
      requireRole(state, 'admin');
      validateStudentInput(input);
      const target = state.users.find((user) => user.id === id);
      if (!target) throw new AppError('no_encontrada');
      // R2.3: la herramienta nunca edita a un administrador.
      if (target.role !== 'student') throw new AppError('no_autorizado');
      assertEmailFree(state, input.email, id);
      target.name = input.name.trim();
      target.email = normalizeEmail(input.email);
      target.phone = input.phone.trim();
    });
  }

  async resetStudentPassword(id: string, password: string): Promise<void> {
    this.store.write((state) => {
      requireRole(state, 'admin');
      const target = state.users.find((user) => user.id === id);
      if (target?.role !== 'student' || !target.active) throw new AppError('no_autorizado');
      if (password.length < MIN_PASSWORD_LENGTH) throw new AppError('desconocido');
      target.password = password;
    });
  }

  async disableStudent(id: string): Promise<void> {
    this.store.write((state) => {
      requireRole(state, 'admin');
      const target = state.users.find((user) => user.id === id);
      if (!target) throw new AppError('no_encontrada');
      if (target.role !== 'student') throw new AppError('no_autorizado');
      target.active = false;
      // R24.2: se lo retira de TODAS sus tareas, también de las completadas y archivadas.
      // `confirmedBy` no se toca (R24.4). No hay aviso «retirado»: ya no puede entrar a leerlo.
      for (const task of state.tasks) {
        task.assigneeIds = task.assigneeIds.filter((assigneeId) => assigneeId !== id);
      }
    });
  }
}
