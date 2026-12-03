// Hook PreToolUse (Bash | PowerShell) del harness: puerta de calidad antes de publicar.
// Si el comando va a subir código (`git push`) o abrir un pull request (`gh pr create`), corre
// lint, check:design y los tests; si algo falla, bloquea con exit 2 y le recuerda al agente pedir
// la revisión adversarial. Cualquier otro comando pasa de inmediato, para no frenar el trabajo.
// Alcance real: solo ve los comandos que corre el agente dentro de Claude Code. Un `git push`
// hecho por el equipo desde su propia terminal no pasa por aquí; la exigencia de la revisión
// adversarial en el flujo del agente la pone review-gate.mjs (antes de escribir pr.md).
import { spawnSync } from 'node:child_process';

// `git push` / `git -C <dir> push` / `gh pr create` como COMANDO: al inicio o tras un separador
// (`&&`, `||`, `;`, `|`, salto de línea). Así un `grep "git push"` no dispara la puerta
// (revisión adversarial, hallazgo 14).
const PUBLICA =
  /(?:^|&&|\|\||[;|\n])\s*(?:git(?:\s+-C\s+(?:"[^"]*"|'[^']*'|\S+))*\s+push\b|gh\s+pr\s+create\b)/;

const PASOS = [
  { nombre: 'lint', comando: 'npm run lint' },
  { nombre: 'check:design', comando: 'npm run check:design' },
  { nombre: 'tests', comando: 'npm test' },
];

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

const comando = entrada?.tool_input?.command;
if (typeof comando !== 'string' || !PUBLICA.test(comando)) process.exit(0);

// En Windows la ruta del proyecto puede llegar con la unidad en minúscula («c:\…», como la abre
// VS Code). Con ese cwd Vitest carga sus módulos dos veces y todas las suites fallan con «failed to
// find the current suite», aunque los tests estén en verde. Se normaliza la letra a mayúscula.
const raiz = (process.env.CLAUDE_PROJECT_DIR ?? process.cwd()).replace(/^([a-z]):/, (_, letra) =>
  `${letra.toUpperCase()}:`,
);
const fallos = [];
for (const paso of PASOS) {
  const resultado = spawnSync(paso.comando, { cwd: raiz, shell: true, encoding: 'utf8' });
  if (resultado.status !== 0) {
    const salida = `${resultado.stdout ?? ''}${resultado.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n');
    fallos.push(`✗ ${paso.nombre}\n${salida}`);
  }
}

if (fallos.length > 0) {
  process.stderr.write(
    [
      'Puerta de calidad: no se publica con la verificación en rojo.',
      ...fallos,
      'Corrige los fallos, vuelve a correr la verificación y pide la revisión del agente',
      '`revisor-adversarial` sobre el diff contra master antes de abrir el PR (AGENTS.md §9).',
    ].join('\n\n') + '\n',
  );
  process.exit(2);
}

// Verde: se permite, pero se recuerda la revisión adversarial y la humana.
process.stdout.write(
  JSON.stringify({
    systemMessage:
      'Puerta de calidad en verde (lint, check:design y tests). Recuerda adjuntar la revisión adversarial y pedir la revisión humana en el PR.',
  }),
);
process.exit(0);
