import type { Task } from '../../../domain';
import { REOPEN_TASK } from '../../copy/reopenTask';

interface ReopeningHistoryProps {
  entries: NonNullable<Task['reopenings']>;
  timeZone: string;
}

export function ReopeningHistory({ entries, timeZone }: ReopeningHistoryProps) {
  const format = new Intl.DateTimeFormat('es-CO', { timeZone, dateStyle: 'medium', timeStyle: 'short' });
  return (
    <section aria-label={REOPEN_TASK.history}>
      <h2>{REOPEN_TASK.history}</h2>
      <ul>
        {entries.map(({ id, confirmation, reopenedBy, reopenedAt }) => (
          <li key={id}>
            {REOPEN_TASK.historyEntry(
              confirmation.by.name, format.format(confirmation.at), reopenedBy.name, format.format(reopenedAt),
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
