import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import type { UserProfile } from '../../../domain';
import { PageHeading, ScreenState, flashState } from '../../components';
import { StudentForm } from '../../components/students/StudentForm';
import { ResetStudentPassword } from '../../components/students/ResetStudentPassword';
import type { StudentFormValues } from '../../components/students/StudentForm';
import { COMMON, genericErrorMessage } from '../../copy/common';
import { BackLink } from '../../layout/BackLink';
import { STUDENT_FORM } from '../../copy/students';
import { NotFoundPage } from '../NotFoundPage';

function useStudentRequestId() {
  const request = useRef<{ key: string; id: string } | null>(null);
  return (target: string, values: StudentFormValues): string => {
    const key = JSON.stringify([target, values.name, values.email, values.phone]);
    if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
    return request.current.id;
  };
}

/**
 * `/estudiantes/nuevo` y `/estudiantes/:id/editar` (spec 01 §5.5). Se distingue con `:id`.
 * Éxito: vuelve a `/estudiantes` con el aviso «hecho».
 */
export function StudentFormPage() {
  const { id } = useParams();
  return id === undefined ? <CreateStudent /> : <EditStudent key={id} id={id} />;
}

function CreateStudent() {
  const { users } = useServices();
  // Tras escribir, las listas en caché ya no valen (spec 12).
  const screenCache = useScreenCache();
  const navigate = useNavigate();
  const requestId = useStudentRequestId();

  const handleSubmit = async (values: StudentFormValues): Promise<void> => {
    await users.createStudent({
      name: values.name,
      email: values.email,
      phone: values.phone,
      initialPassword: values.initialPassword,
    }, requestId('nuevo', values));
    screenCache.clear();
    navigate('/estudiantes', { state: flashState({ text: STUDENT_FORM.created(values.name) }) });
  };

  return (
    <section>
      <BackLink to="/estudiantes">{COMMON.back.students}</BackLink>
      <PageHeading title={STUDENT_FORM.createTitle} />
      <StudentForm mode="create" onSubmit={handleSubmit} />
    </section>
  );
}

type EditState =
  | { status: 'loading' }
  | { status: 'error'; code: AppErrorCode }
  | { status: 'notFound' }
  | { status: 'ready'; student: UserProfile };

function EditStudent({ id }: { id: string }) {
  const { users } = useServices();
  // Tras escribir, las listas en caché ya no valen (spec 12).
  const screenCache = useScreenCache();
  const navigate = useNavigate();
  const requestId = useStudentRequestId();
  const [state, setState] = useState<EditState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        // Solo activos: un estudiante dado de baja no se edita ni se restaura (spec 01 §5.4), y
        // un administrador nunca aparece en esta lista (R2.3), así que su id cae en «no encontrada».
        const students = await users.listStudents({ activeOnly: true });
        if (!active) return;
        const student = students.find((candidate) => candidate.id === id);
        setState(student ? { status: 'ready', student } : { status: 'notFound' });
      } catch (error) {
        if (active) setState({ status: 'error', code: isAppError(error) ? error.code : 'desconocido' });
      }
    })();
    return () => {
      active = false;
    };
  }, [users, id, attempt]);

  if (state.status === 'notFound') return <NotFoundPage />;

  const handleSubmit = async (values: StudentFormValues): Promise<void> => {
    await users.updateStudent(id, { name: values.name, email: values.email, phone: values.phone }, requestId(id, values));
    screenCache.clear();
    navigate('/estudiantes', { state: flashState({ text: STUDENT_FORM.edited(values.name) }) });
  };

  return (
    <section>
      <BackLink to="/estudiantes">{COMMON.back.students}</BackLink>
      <PageHeading title={STUDENT_FORM.editTitle} />
      {state.status === 'loading' ? <ScreenState kind="loading" count={1} /> : null}
      {state.status === 'error' ? (
        <ScreenState
          kind="error"
          message={genericErrorMessage(state.code)}
          onRetry={() => {
            setState({ status: 'loading' });
            setAttempt((value) => value + 1);
          }}
        />
      ) : null}
      {state.status === 'ready' ? (
        <div className="form-stack">
          <StudentForm mode="edit" initial={state.student} onSubmit={handleSubmit} />
          <div><ResetStudentPassword student={state.student} /></div>
        </div>
      ) : null}
    </section>
  );
}
