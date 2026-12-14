import { useEffect, useRef, useState } from 'react';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { UserProfile } from '../../../domain';
import { ButtonLink, FlashNotice, Notice, PageHeading, ScreenState } from '../../components';
import { DisableStudentDialog } from '../../components/students/DisableStudentDialog';
import { StudentRow } from '../../components/students/StudentRow';
import { genericErrorMessage } from '../../copy/common';
import { STUDENTS } from '../../copy/students';
import { useStudentList } from '../../hooks/students/useStudentList';
import { TopActions } from '../../layout/TopActions';
import './StudentsPage.css';

/**
 * `/estudiantes` (spec 01 §5.4, AC-E1-12, 18 y 21). Solo administradores (guard de la ruta).
 * La lista nunca incluye administradores (R2.3). Las cuentas dadas de baja tienen su propia sección.
 */
export function StudentsPage() {
  const { users } = useServices();
  // Tras escribir, las listas en caché ya no valen (spec 12).
  const screenCache = useScreenCache();
  const { state, reload, markStudentInactive } = useStudentList();
  const [target, setTarget] = useState<UserProfile | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [doneText, setDoneText] = useState<string | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // La fila de quien se dio de baja desaparece, y con ella el control que abrió el diálogo: el
  // foco se perdería. Se lleva al aviso de éxito para que quien usa teclado o lector siga ubicado.
  useEffect(() => {
    if (doneText) doneRef.current?.focus();
  }, [doneText]);

  const openDialog = (student: UserProfile): void => {
    setDialogError(null);
    setTarget(student);
  };

  const confirmDisable = async (): Promise<void> => {
    if (target === null || busy) return;
    setBusy(true);
    setDialogError(null);
    try {
      await users.disableStudent(target.id);
      screenCache.clear();
      markStudentInactive(target.id);
      setDoneText(STUDENTS.disabledDone(target.name));
      setTarget(null);
    } catch (error) {
      setDialogError(genericErrorMessage(isAppError(error) ? error.code : 'desconocido'));
    } finally {
      setBusy(false);
    }
  };

  const taskCount = target && state.status === 'ready' ? (state.taskCounts.get(target.id) ?? 0) : 0;
  const activeStudents = state.status === 'ready' ? state.students.filter((student) => student.active) : [];
  const inactiveStudents = state.status === 'ready' ? state.students.filter((student) => !student.active) : [];

  return (
    <section>
      <PageHeading title={STUDENTS.title} />
      {/* El único botón primario de la pantalla: el bloque morado (principio 2). Va arriba a la
          derecha con las acciones del marco (spec 12). */}
      <TopActions>
        <ButtonLink icon="plus" to="/estudiantes/nuevo" className="top-action" aria-label={STUDENTS.createName}>
          <span className="top-action__label">{STUDENTS.createShort}</span>
        </ButtonLink>
      </TopActions>

      <div className="students__notices">
        <FlashNotice />
        {doneText ? (
          <div ref={doneRef} tabIndex={-1} className="students__done">
            <Notice tone="lime" icon="check">
              {doneText}
            </Notice>
          </div>
        ) : null}
      </div>

      {state.status === 'loading' ? <ScreenState kind="loading" /> : null}
      {state.status === 'error' ? (
        <ScreenState kind="error" message={genericErrorMessage(state.code)} onRetry={reload} />
      ) : null}
      {state.status === 'ready' && state.students.length === 0 ? (
        <ScreenState kind="empty" text={STUDENTS.empty} />
      ) : null}
      {activeStudents.length > 0 ? (
        <ul className="students__list" aria-label={STUDENTS.list}>
          {activeStudents.map((student) => (
            <StudentRow key={student.id} student={student} onDisable={openDialog} />
          ))}
        </ul>
      ) : null}
      {inactiveStudents.length > 0 ? (
        <section className="students__inactive">
          <h2>{STUDENTS.inactive}</h2>
          <ul className="students__list" aria-label={STUDENTS.inactive}>
            {inactiveStudents.map((student) => <StudentRow key={student.id} student={student} onDisable={openDialog} />)}
          </ul>
        </section>
      ) : null}

      <DisableStudentDialog
        student={target}
        taskCount={taskCount}
        busy={busy}
        error={dialogError}
        onConfirm={() => void confirmDisable()}
        onCancel={() => setTarget(null)}
      />
    </section>
  );
}
