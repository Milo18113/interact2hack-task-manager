import { useState } from 'react';
import type { ReactNode } from 'react';
import { STATUS_ORDER } from '../../../domain';
import {
  Button,
  ChecklistItem,
  Dialog,
  DueSoonBadge,
  Field,
  FieldSelect,
  FieldTextarea,
  Icon,
  Notice,
  ScreenState,
  StatusBadge,
  TaskStrip,
} from '../../components';
import type { IconName } from '../../components';
import { useServices } from '../../../app/servicesContext';
import { galleryTasks } from './galleryData';
import './ComponentsGalleryPage.css';

const ICONS: IconName[] = [
  'play', 'check', 'clock', 'hourglass', 'alert', 'pin', 'people', 'person-off', 'bell', 'archive', 'chevron', 'close', 'plus',
  'board', 'list', 'person', 'sign-out', 'save',
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="gallery__section">
      <h2 className="gallery__heading">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Catálogo de componentes para inspección visual (solo en desarrollo, `/__componentes`).
 * Es un muestrario: aquí sí hay varios botones primarios juntos, cosa que una pantalla real no
 * puede tener (principio 2, D-08). Las franjas son enlaces reales a `/tareas/:id` (que aquí no existen).
 */
export function ComponentsGalleryPage() {
  const { clock, timeZone } = useServices();
  const now = clock.now();
  const tasks = galleryTasks(now);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [checked, setChecked] = useState(false);

  return (
    <main className="gallery" id="contenido">
      <h1 className="gallery__title">Componentes</h1>

      <Section title="Botones">
        <div className="gallery__row">
          <Button>Guardar cambios</Button>
          <Button variant="secondary">Cancelar</Button>
          <Button variant="danger">Dar de baja</Button>
          <Button icon="plus">Crear tarea</Button>
          <div className="gallery__on-accent">
            <Button variant="on-accent">Ver avisos</Button>
          </div>
        </div>
        <div className="gallery__row">
          <Button disabled aria-describedby="why-disabled">
            Confirmar ejecución
          </Button>
          <p className="gallery__help" id="why-disabled">
            Faltan 2 pasos por marcar
          </p>
        </div>
        <div className="gallery__narrow">
          <Button fullWidth>Ancho completo</Button>
        </div>
      </Section>

      <Section title="Campos">
        <div className="gallery__grid">
          <Field label="Título" placeholder="Por ejemplo: Check-in de participantes" />
          <Field label="Lugar o aula" help="Escribe el lugar donde se hace la tarea." defaultValue="Hall principal" />
          <Field label="Correo" type="email" error="Revisa el correo: debe tener la forma nombre@dominio." defaultValue="ana.torres" />
          <FieldTextarea
            label="Observaciones"
            optional
            help="Las ven todos los responsables de la tarea."
            placeholder="Escribe algo que deba saber el resto del staff"
          />
          <FieldSelect label="Estado" defaultValue="todas">
            <option value="todas">Todas</option>
            <option value="vencidas">Vencidas</option>
          </FieldSelect>
        </div>
      </Section>

      <Section title="Insignias de estado">
        <div className="gallery__row">
          {STATUS_ORDER.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
          <DueSoonBadge minutes={25} />
        </div>
        <div className="gallery__row gallery__on-accent">
          {STATUS_ORDER.map((status) => (
            <StatusBadge key={status} status={status} onAccent />
          ))}
          <DueSoonBadge minutes={25} onAccent />
        </div>
        <div className="gallery__row gallery__squeeze">
          <StatusBadge status="in_progress" />
          <DueSoonBadge minutes={25} />
        </div>
      </Section>

      <Section title="Franjas · lista del estudiante">
        <div className="gallery__strips">
          <TaskStrip task={tasks.overdue} now={now} timeZone={timeZone} variant="student" />
          <TaskStrip task={tasks.dueSoon} now={now} timeZone={timeZone} variant="student" />
          <TaskStrip task={tasks.pending} now={now} timeZone={timeZone} variant="student" />
          <TaskStrip task={tasks.completed} now={now} timeZone={timeZone} variant="student" />
        </div>
      </Section>
      <Section title="Franjas · tablero del administrador">
        <div className="gallery__strips">
          <TaskStrip task={tasks.overdue} now={now} timeZone={timeZone} variant="board" />
          <TaskStrip task={tasks.dueSoon} now={now} timeZone={timeZone} variant="board" />
          <TaskStrip task={tasks.unassigned} now={now} timeZone={timeZone} variant="board" />
        </div>
      </Section>

      <Section title="Ítems de checklist">
        <div className="gallery__narrow">
          <ChecklistItem number={1} text="Instalar las 3 mesas de registro" checked />
          <ChecklistItem number={2} text="Conectar los lectores de QR" checked={checked} onChange={setChecked} />
          <ChecklistItem number={3} text="Imprimir la lista de inscritos" checked={false} readOnly />
        </div>
      </Section>

      <Section title="Avisos">
        <div className="gallery__notices">
          <Notice tone="lime" icon="play" title="Nueva tarea para ti" time="Hoy · 09:42">
            «Preparar el desayuno del sábado» · Cafetería del campus · Mañana 07:30
          </Notice>
          <Notice tone="amber" icon="hourglass" title="Próxima a vencer" time="Hoy · 09:10">
            «Check-in de participantes» vence en 25 min · faltan 3 pasos
          </Notice>
          <Notice tone="red" icon="alert" role="alert" title="Tarea vencida">
            «Preparar la sala de mentorías del Reto 02» venció a las 08:30. Todavía puedes completarla.
          </Notice>
          <Notice tone="gray" icon="check" title="Completada por otra persona">
            Sofía Ruiz completó «Repartir kits de bienvenida» · 08:52
          </Notice>
          <Notice tone="purple" icon="clock" title="Cambió la hora">
            «Check-in de participantes» ahora vence hoy a las 10:00
          </Notice>
          <Notice tone="lime" icon="check">
            Creaste «Check-in de participantes».
          </Notice>
        </div>
      </Section>

      <Section title="Diálogo">
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Abrir diálogo
        </Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="¿Confirmar la ejecución?"
          actions={
            <>
              <Button onClick={() => setDialogOpen(false)}>Confirmar ejecución</Button>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Aún no
              </Button>
            </>
          }
        >
          Se marcará como completada para Ana Torres y Luis Mena. Quedará registrada a tu nombre.
        </Dialog>
      </Section>

      <Section title="Estados de pantalla">
        <div className="gallery__narrow">
          <ScreenState kind="loading" count={2} />
          <ScreenState
            kind="empty"
            title="Todavía no hay tareas"
            text="Crea la primera y asígnala a tu staff."
            action={<Button icon="plus">Crear tarea</Button>}
          />
          <ScreenState kind="error" message="No se pudo guardar tu avance." onRetry={() => undefined} />
        </div>
      </Section>

      <Section title="Iconos">
        <ul className="gallery__icons">
          {ICONS.map((name) => (
            <li key={name} className="gallery__icon">
              <Icon name={name} size={28} />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
