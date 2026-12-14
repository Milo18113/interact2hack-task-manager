import { useServices } from '../../../app/servicesContext';
import { genericErrorMessage } from '../../copy/common';
import { BOARD } from '../../copy/board';
import { ButtonLink, FlashNotice, Notice, PageHeading, ScreenState } from '../../components';
import { BoardView } from '../../components/board/BoardView';
import { useBoardTasks } from '../../hooks/board/useBoardTasks';
import { TopActions } from '../../layout/TopActions';

/**
 * `/tablero` · Tablero de cumplimiento del administrador (E4, spec 01 §5.1, R19–R22).
 * Pide las tareas, las mantiene al día cada 30 s y las pinta con `BoardView`. Solo el
 * administrador llega aquí: el guard de la ruta ya redirige al estudiante (AC-E4-01).
 */
export function BoardPage() {
  const { timeZone } = useServices();
  const { state, retry } = useBoardTasks();
  const isEmpty = state.status === 'ready' && state.tasks.length === 0;

  // Con el tablero vacío el botón «Crear tarea» vive en el estado vacío: dos botones morados
  // en la misma pantalla romperían «un solo bloque morado» (AC-E4-13, D-08).
  const createTask = (
    <ButtonLink to="/tareas/nueva" icon="plus">
      {BOARD.createTask}
    </ButtonLink>
  );

  return (
    <>
      <PageHeading title={BOARD.title} />
      {/* Arriba a la derecha con las acciones del marco (spec 12): en celular solo el ícono «+». */}
      {isEmpty ? null : (
        <TopActions>
          <ButtonLink to="/tareas/nueva" icon="plus" className="top-action">
            <span className="top-action__label">{BOARD.createTask}</span>
          </ButtonLink>
        </TopActions>
      )}
      <FlashNotice />

      {state.status === 'loading' ? <ScreenState kind="loading" count={4} /> : null}

      {state.status === 'error' ? (
        <ScreenState
          kind="error"
          title={BOARD.loadError.title}
          message={genericErrorMessage(state.code)}
          onRetry={retry}
        />
      ) : null}

      {state.status === 'ready' ? (
        <>
          {state.refreshFailed ? (
            <Notice tone="amber" icon="alert" role="status">
              {BOARD.refreshFailed}
            </Notice>
          ) : null}
          {isEmpty ? (
            <ScreenState
              kind="empty"
              title={BOARD.empty.title}
              text={BOARD.empty.text}
              action={createTask}
            />
          ) : (
            <BoardView tasks={state.tasks} now={state.now} timeZone={timeZone} />
          )}
        </>
      ) : null}
    </>
  );
}
