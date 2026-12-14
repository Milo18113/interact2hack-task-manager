import type { UserProfile } from '../../domain';

/**
 * Port de usuarios (E1; spec 00 §3.1 `perfiles` y §6 Edge Function `admin-usuarios`).
 * Contrato front ↔ back: lo implementa Juanda. Las escrituras pasan por la Edge Function
 * porque necesitan la service role key, que nunca llega al frontend.
 */
export interface StudentInput {
  name: string;
  email: string;
  phone: string;
}

export interface NewStudentInput extends StudentInput {
  /** Contraseña inicial que asigna el administrador (R3.3); 8 caracteres o más. */
  initialPassword: string;
}

export interface UserRepository {
  /** Perfil del usuario con sesión, o null si no tiene fila en `perfiles`. */
  getCurrentProfile(): Promise<UserProfile | null>;
  /** Estudiantes; con `activeOnly` solo los activos, para el Selector de responsables (D-23). */
  listStudents(options: { activeOnly: boolean }): Promise<UserProfile[]>;
  /** Crea un estudiante con contraseña inicial (R3.2). Lanza `correo_repetido` (R4.3). Devuelve el id. */
  createStudent(input: NewStudentInput, requestId?: string): Promise<string>;
  /** Edita nombre, correo y teléfono de un estudiante; nunca de un administrador (R2.3, R4.4). */
  updateStudent(id: string, input: StudentInput, requestId?: string): Promise<void>;
  resetStudentPassword(id: string, password: string): Promise<void>;
  /** Da de baja: deshabilita la cuenta y lo retira de todas sus tareas (R24.1–R24.4). */
  disableStudent(id: string): Promise<void>;
}
