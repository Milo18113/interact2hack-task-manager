import { useEffect, useState } from 'react';
import { useServices } from '../../../app/servicesContext';

const NONE: ReadonlySet<string> = new Set();

/**
 * Ids de los estudiantes dados de baja. El administrador los necesita para el detalle de una tarea
 * que confirmó alguien cuya cuenta ya no existe: «Confirmó Diego Salazar (cuenta deshabilitada)»
 * (spec 01 §5.2, R24.4). Solo se pide cuando hace falta; un fallo no rompe el detalle.
 */
export function useDisabledAccountIds(enabled: boolean): ReadonlySet<string> {
  const { users } = useServices();
  const [ids, setIds] = useState<ReadonlySet<string>>(NONE);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void users
      .listStudents({ activeOnly: false })
      .then((students) => {
        if (active) setIds(new Set(students.filter((student) => !student.active).map((student) => student.id)));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [enabled, users]);

  return ids;
}
