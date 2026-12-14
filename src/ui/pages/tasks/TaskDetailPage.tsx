import { useParams } from 'react-router-dom';
import { useAuth } from '../../../app/authContext';
import { useServices } from '../../../app/servicesContext';
import { ScreenState } from '../../components';
import { TaskDetailView } from '../../components/tasks-student/TaskDetailView';
import { useDisabledAccountIds } from '../../hooks/execution/useDisabledAccountIds';
import { useNow } from '../../hooks/execution/useNow';
import { useTaskDetail } from '../../hooks/execution/useTaskDetail';
import { NotFoundPage } from '../NotFoundPage';
import { AdminTaskActions } from './AdminTaskActions';

/**
 * `/tareas/:id` para los DOS perfiles (spec 01 §4.3 y §5.2, E3). El estudiante responsable marca los
 * pasos, escribe observaciones, guarda y confirma; el administrador ve lo mismo en SOLO LECTURA (R12.3,
 * R19.4) y, debajo del encabezado, los botones «Editar» y «Archivar» de E2.
 * Una tarea ajena, archivada o inexistente es «No encontramos esta página» (AC-E3-01).
 */
export function TaskDetailPage() {
  const { id } = useParams();
  // `key`: al pasar de una tarea a otra (mismo componente de ruta) se empieza de cero, sin arrastrar
  // pasos marcados ni avisos de la anterior.
  return <TaskDetailScreen key={id} id={id} />;
}

function TaskDetailScreen({ id }: { id: string | undefined }) {
  const { profile } = useAuth();
  const { timeZone } = useServices();
  const now = useNow();
  const detail = useTaskDetail(id);
  const isAdmin = profile?.role === 'admin';
  const disabledAccountIds = useDisabledAccountIds(isAdmin && detail.task?.confirmation != null);

  // Esqueleto con la forma del detalle (L-09): encabezado y pasos, no franjas.
  if (detail.phase === 'loading') return <ScreenState kind="loading" shape="detail" count={4} />;
  if (detail.phase === 'error') return <ScreenState kind="error" message={detail.errorMessage} onRetry={detail.reload} />;
  if (detail.phase === 'notFound' || detail.task === null) return <NotFoundPage />;

  return (
    <TaskDetailView
      detail={detail}
      task={detail.task}
      now={now}
      timeZone={timeZone}
      isAdmin={isAdmin}
      adminActions={isAdmin ? <AdminTaskActions task={detail.task} onReopened={detail.reload} /> : undefined}
      disabledAccountIds={disabledAccountIds}
    />
  );
}
