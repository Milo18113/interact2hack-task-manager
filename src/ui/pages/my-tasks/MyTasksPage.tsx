import { useEffect, useMemo } from 'react';
import { useServices } from '../../../app/servicesContext';
import { computeUrgencySignal, groupForBoard } from '../../../domain';
import { PageHeading, ScreenState } from '../../components';
import { UrgencySignal } from '../../components/notices/UrgencySignal';
import { StudentTaskGroups } from '../../components/tasks-student/StudentTaskGroups';
import { genericErrorMessage } from '../../copy/common';
import { MY_TASKS } from '../../copy/execution';
import { useMyTasks } from '../../hooks/execution/useMyTasks';
import { useOptionalStudentNotices } from '../../layout/studentNoticesContext';

/**
 * «Mis tareas» del estudiante (spec 01 §4.1, E3 y E5): la Señal de urgencia arriba, solo si hay algo
 * urgente (R27.3), y debajo los grupos por estado en el orden de R19.3.
 *
 * La Señal se calcula aquí con las tareas y los avisos del contexto, que es el único que sincroniza
 * los avisos por hora: así la Campana, el Panel y la Señal siempre cuentan lo mismo. Se recalcula al
 * cargar, al volver de un detalle (la página se vuelve a montar), al cerrar el Panel y cada 30 s.
 */
export function MyTasksPage() {
  const { timeZone } = useServices();
  const { state, now, reload } = useMyTasks();
  const noticesContext = useOptionalStudentNotices();
  const refresh = noticesContext?.refresh;
  const notices = noticesContext?.notices;

  // Al entrar a «Mis tareas» se vuelven a leer los avisos: puede haber llegado uno mientras estaba en otra pantalla.
  useEffect(() => {
    void refresh?.();
  }, [refresh]);

  const view = useMemo(() => {
    if (state.status !== 'ready') return null;
    return {
      groups: groupForBoard(state.tasks, now),
      signal: notices ? computeUrgencySignal(state.tasks, notices, now) : null,
    };
  }, [state, notices, now]);

  return (
    <section>
      <PageHeading title={MY_TASKS.title} />
      {state.status === 'loading' ? <ScreenState kind="loading" /> : null}
      {state.status === 'error' ? (
        <ScreenState kind="error" message={genericErrorMessage(state.code)} onRetry={reload} />
      ) : null}
      {view !== null && view.groups.length === 0 ? <ScreenState kind="empty" text={MY_TASKS.empty} /> : null}
      {view !== null && view.groups.length > 0 ? (
        <>
          {view.signal && noticesContext
            ? <UrgencySignal signal={view.signal} onOpen={noticesContext.openPanel} />
            : null}
          <StudentTaskGroups groups={view.groups} now={now} timeZone={timeZone} />
        </>
      ) : null}
    </section>
  );
}
