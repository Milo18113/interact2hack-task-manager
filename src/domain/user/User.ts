/** Perfiles de R1: cada usuario tiene uno solo. */
export type Role = 'admin' | 'student';

/** Datos de un usuario (R4.1). El correo es único (R4.3). */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  /** false = dado de baja: pierde el acceso y no aparece en el Selector de responsables (R24.1, D-23). */
  active: boolean;
}

export function isAdmin(user: UserProfile): boolean {
  return user.role === 'admin';
}
