import type { UrgencyPhrase, UrgencySignal } from '../../domain';

/**
 * Textos de la Señal de urgencia (plan §2.1, confirmados por Milo el 1 dic 2026).
 * Cuando la spec 01 incorpore la Señal, estos textos deben coincidir con ella.
 */
const PHRASE: Record<Exclude<UrgencyPhrase, 'new'>, string> = {
  no_panic: '¡Sin pánico!',
  keep_going: '¡Sigamos!',
  lets_go: '¡Vamos!',
  heads_up: '¡Pilas!',
};

export interface UrgencySignalCopy {
  /** Titular corto en Big Shoulders (`--texto-senal`). */
  phrase: string;
  /** Solo lo que no es cero: «1 vencida · 1 en 25 min · 2 nuevas». */
  detail: string;
  /** Nombre accesible del botón: tocar la Señal abre el Panel de avisos. */
  accessibleName: string;
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function describeUrgencySignal(signal: UrgencySignal): UrgencySignalCopy {
  const phrase =
    signal.phrase === 'new' ? (signal.fresh === 1 ? '¡Nueva!' : '¡Nuevas!') : PHRASE[signal.phrase];

  const parts: string[] = [];
  if (signal.overdue > 0) parts.push(plural(signal.overdue, 'vencida', 'vencidas'));
  if (signal.dueSoon === 1 && signal.dueSoonMinutes !== null) {
    parts.push(`1 en ${signal.dueSoonMinutes} min`);
  } else if (signal.dueSoon > 1) {
    parts.push(`${signal.dueSoon} por vencer`);
  }
  if (signal.fresh > 0) parts.push(plural(signal.fresh, 'nueva', 'nuevas'));
  const detail = parts.join(' · ');

  return { phrase, detail, accessibleName: `${phrase} ${detail}. Ver avisos` };
}
