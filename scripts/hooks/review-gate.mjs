// Hook PreToolUse (Write | Edit | MultiEdit) del harness: puerta de revisión adversarial.
// El flujo (AGENTS.md §9, skill /siguiente-spec) termina con el agente redactando el PR en
// `docs/specs/<NN-slug>/pr.md` (o `docs/entregas/<algo>/pr.md` para una entrega). Antes de dejarlo
// escribir ese archivo, esta puerta exige que en la misma carpeta exista `revision-adversarial.md`
// con la tabla de hallazgos y su decisión (Aceptado / Rechazado). Sin revisión, no hay PR.
// Cualquier otro archivo pasa de inmediato: nunca bloquea ediciones normales.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';

// Carpeta de una spec (docs/specs/NN-slug/) o de una entrega (docs/entregas/<algo>/), y su pr.md.
const ES_PR = /^docs\/(?:specs\/\d{2}-[^/]+|entregas\/[^/]+)\/pr\.md$/i;

async function leerEntrada() {
  let texto = '';
  for await (const trozo of process.stdin) texto += trozo;
  return texto.trim() === '' ? {} : JSON.parse(texto);
}

let entrada;
try {
  entrada = await leerEntrada();
} catch {
  process.exit(0); // Entrada ilegible: no es asunto de esta puerta.
}

const archivo = entrada?.tool_input?.file_path;
if (typeof archivo !== 'string') process.exit(0);

const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const absoluto = isAbsolute(archivo) ? archivo : resolve(raiz, archivo);
const relativo = relative(raiz, absoluto).replaceAll('\\', '/');
if (!ES_PR.test(relativo)) process.exit(0);

const revision = join(dirname(absoluto), 'revision-adversarial.md');
const revisionRelativa = relative(raiz, revision).replaceAll('\\', '/');

function bloquear(motivo) {
  process.stderr.write(
    [
      `Puerta de revisión adversarial: no se escribe ${relativo} todavía.`,
      motivo,
      'Pasos: lanza el agente `revisor-adversarial` sobre el diff de la rama contra master, guarda su',
      `informe en ${revisionRelativa} con la tabla «# · Severidad · Hallazgo · Evidencia · Decisión · Razón»`,
      '(Decisión = Aceptado o Rechazado en cada fila) y vuelve a escribir el PR (AGENTS.md §9).',
    ].join('\n') + '\n',
  );
  process.exit(2);
}

if (!existsSync(revision)) bloquear(`Falta ${revisionRelativa}.`);

const texto = readFileSync(revision, 'utf8');
// La tabla debe tener una columna «Decisión» en su encabezado y al menos una fila decidida.
const tieneColumna = /^\|.*\bDecisi[oó]n\b.*\|\s*$/im.test(texto);
const tieneDecisiones = /^\|.*\b(Aceptad[oa]|Rechazad[oa])\b.*\|\s*$/im.test(texto);
if (!tieneColumna || !tieneDecisiones) {
  bloquear(
    `${revisionRelativa} existe, pero no tiene la tabla de hallazgos con la columna «Decisión» y filas Aceptado/Rechazado.`,
  );
}

process.exit(0);
