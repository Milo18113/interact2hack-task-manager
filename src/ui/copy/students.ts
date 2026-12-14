/**
 * Textos de la gestión de estudiantes (E1), copiados de docs/specs/01-pantallas-y-textos.md §5.4 y §5.5.
 * Si un texto cambia, se cambia primero en la spec. Lo marcado «[no está en la spec]» es un texto
 * que la spec no define y que se agregó para que la pantalla funcione.
 */

export const STUDENT_PASSWORD_RESET = {
  action: 'Restablecer contraseña',
  title: (name: string) => `¿Restablecer la contraseña de ${name}?`,
  help: 'Comparte la nueva contraseña con el estudiante por un canal privado.',
  done: (name: string) => `Restableciste la contraseña de ${name}.`,
} as const;

export const STUDENTS = {
  inactive: 'Estudiantes inactivos',
  title: 'Estudiantes',
  create: 'Crear estudiante',
  // Acción de arriba (spec 12): en escritorio dice «Nuevo»; en celular solo el ícono «+». El nombre
  // accesible contiene el texto visible (WCAG 2.5.3).
  createShort: 'Nuevo',
  createName: 'Nuevo estudiante',
  edit: 'Editar',
  disable: 'Dar de baja',
  // Nombres accesibles que empiezan con el texto visible del botón y dicen a quién afectan.
  editLabel: (name: string): string => `Editar a ${name}`,
  disableLabel: (name: string): string => `Dar de baja a ${name}`,
  empty: 'Todavía no hay estudiantes. Crea el primero para asignarle tareas.',
  list: 'Estudiantes del staff',
  disableDialog: {
    title: (name: string): string => `¿Dar de baja a ${name}?`,
    /**
     * Spec: «Perderá el acceso y se retirará de sus {n} tareas. Se conserva quién confirmó cada una.»
     * Con 0 tareas: «Perderá el acceso a la herramienta.» Con 1 tarea se usa el singular
     * [no está en la spec]: «sus 1 tareas» no se lee bien.
     */
    text: (taskCount: number): string => {
      if (taskCount === 0) return 'Perderá el acceso a la herramienta.';
      if (taskCount === 1) return 'Perderá el acceso y se retirará de su tarea. Se conserva quién la confirmó.';
      return `Perderá el acceso y se retirará de sus ${taskCount} tareas. Se conserva quién confirmó cada una.`;
    },
    confirm: 'Dar de baja',
    cancel: 'Cancelar',
    // [no está en la spec] mientras se espera la respuesta.
    confirming: 'Dando de baja…',
  },
  disabledDone: (name: string): string => `Diste de baja a ${name}.`,
} as const;

export const STUDENT_FORM = {
  createTitle: 'Crear estudiante',
  editTitle: 'Editar estudiante',
  name: 'Nombre',
  email: 'Correo',
  phone: 'Teléfono',
  initialPassword: 'Contraseña inicial',
  initialPasswordHelp: 'Mínimo 8 caracteres. Compártela con el estudiante; podrá cambiarla en Mi cuenta.',
  createSubmit: 'Crear estudiante',
  editSubmit: 'Guardar cambios',
  // [no está en la spec] mientras se espera la respuesta.
  submitting: 'Guardando…',
  cancel: 'Cancelar',
  created: (name: string): string => `Creaste a ${name}.`,
  edited: (name: string): string => `Guardaste los cambios de ${name}.`,
  errors: {
    serviceUnavailable: 'No pudimos comunicarnos con el servicio de estudiantes. Inténtalo de nuevo.',
    nameRequired: 'Escribe el nombre.',
    emailRequired: 'Escribe el correo.',
    phoneRequired: 'Escribe el teléfono.',
    passwordRequired: 'Escribe una contraseña inicial.',
    emailInvalid: 'Revisa el correo: debe tener la forma nombre@dominio.',
    emailTaken: 'Ya hay una cuenta con este correo. Revisa también los estudiantes inactivos.',
    passwordTooShort: 'La contraseña necesita al menos 8 caracteres.',
  },
} as const;
