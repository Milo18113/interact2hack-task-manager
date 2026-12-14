import { useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import type { TaskInput } from '../../../application/ports';
import { PageHeading, ScreenState, flashState } from '../../components';
import { TaskForm } from '../../components/tasks/TaskForm';
import { COMMON, genericErrorMessage } from '../../copy/common';
import { BackLink } from '../../layout/BackLink';
import { TASK_FORM, TASK_FORM_FLASH } from '../../copy/taskForm';
import { useTaskFormData } from '../../hooks/tasks/useTaskFormData';
import { NotFoundPage } from '../NotFoundPage';

/**
 * `/tareas/nueva` (crear) y `/tareas/:id/editar` (editar o reagendar) · spec 01 §5.3 ·
 * 03-gestion-de-tareas.md. Esta pantalla carga los datos y decide adónde ir al guardar; el
 * formulario en sí vive en `components/tasks/TaskForm`.
 */
export function TaskFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, clock, timeZone, notices } = useServices();
  // Tras escribir, las listas en caché ya no valen (spec 12).
  const screenCache = useScreenCache();
  const data = useTaskFormData(id);
  const requestId = useRef<string | null>(null);
  const isEdit = id !== undefined;
  const title = isEdit ? TASK_FORM.titleEdit : TASK_FORM.titleCreate;

  if (data.status === 'notFound') return <NotFoundPage />;

  const handleSubmit = async (input: TaskInput): Promise<void> => {
    if (id === undefined) {
      requestId.current ??= crypto.randomUUID();
      await tasks.create(input, requestId.current);
      screenCache.clear();
      navigate('/tablero', { state: flashState({ text: TASK_FORM_FLASH.created(input.title) }) });
      return;
    }
    if (data.status === 'ready' && data.task) {
      await tasks.update(id, input, data.task);
      screenCache.clear();
    }
    navigate(`/tareas/${id}`, { state: flashState({ text: TASK_FORM_FLASH.edited(input.title) }) });
  };

  return (
    <section>
      {isEdit ? (
        <BackLink to={`/tareas/${id}`}>{COMMON.back.task}</BackLink>
      ) : (
        <BackLink to="/tablero">{COMMON.back.board}</BackLink>
      )}
      <PageHeading title={title} />
      {data.status === 'loading' ? <ScreenState kind="loading" count={3} /> : null}
      {data.status === 'error' ? (
        <ScreenState
          kind="error"
          message={genericErrorMessage(data.code)}
          title={TASK_FORM.loadError}
          onRetry={data.reload}
        />
      ) : null}
      {data.status === 'ready' ? (
        // `key`: al pasar de una tarea a otra el formulario arranca limpio, no con lo escrito antes.
        <TaskForm
          key={id ?? 'nueva'}
          original={data.task}
          students={data.students}
          clock={clock}
          timeZone={timeZone}
          onSubmit={handleSubmit}
          noticesEnabled={notices !== null}
          cancelTo={isEdit ? `/tareas/${id}` : '/tablero'}
        />
      ) : null}
    </section>
  );
}
