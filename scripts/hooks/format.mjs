// Hook PostToolUse (Edit | Write | MultiEdit) del harness: aplica los autofixes de ESLint
// (`eslint --fix`) al archivo de código que el agente acaba de editar. Ojo: NO es un formateador
// completo; eslint.config.js no trae reglas de estilo (no hay Prettier ni @stylistic), así que solo
// corrige lo que las reglas activas saben arreglar, como `prefer-const` (deuda técnica DT-17).
// Nunca bloquea: si algo falla lo cuenta por stderr y sale en 0, porque un formateador roto no debe
// impedir que el agente siga trabajando.
import { spawnSync } from 'node:child_process';
import { isAbsolute, relative, resolve } from 'node:path';

const EXTENSIONES = /\.(ts|tsx|js|mjs)$/i;
// Solo el código que el proyecto lintea; docs/, supabase/ y public/ quedan fuera (eslint.config.js).
const CARPETAS = ['src', 'scripts'];
// En Windows `npx` es `npx.cmd` y necesita shell; con shell, un nombre con estos caracteres se
// interpretaría como comando. Se rechazan esos nombres en vez de intentar escaparlos (revisión
// adversarial, hallazgo 14).
const CARACTERES_DE_SHELL = /[&|;<>^"'`$%!()\r\n]/;

async function leerEntrada() {
  let texto = '';
  for await (const trozo of process.stdin) texto += trozo;
  return texto.trim() === '' ? {} : JSON.parse(texto);
}

try {
  const entrada = await leerEntrada();
  const archivo = entrada?.tool_input?.file_path ?? entrada?.tool_response?.filePath;
  if (typeof archivo !== 'string' || !EXTENSIONES.test(archivo)) process.exit(0);

  const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const absoluto = isAbsolute(archivo) ? archivo : resolve(raiz, archivo);
  const relativo = relative(raiz, absoluto).replaceAll('\\', '/');
  const dentro = CARPETAS.some((carpeta) => relativo.startsWith(`${carpeta}/`));
  if (!dentro || relativo.startsWith('..')) process.exit(0);

  if (CARACTERES_DE_SHELL.test(relativo)) {
    process.stderr.write(`[format] se omite ${relativo}: el nombre tiene caracteres de shell.\n`);
    process.exit(0);
  }

  // Argumentos separados (no una cadena armada a mano). En Windows hace falta shell para npx.cmd;
  // la ruta va entre comillas por los espacios y ya se descartaron los caracteres de shell.
  const enWindows = process.platform === 'win32';
  const resultado = spawnSync('npx', ['eslint', '--fix', enWindows ? `"${relativo}"` : relativo], {
    cwd: raiz,
    shell: enWindows,
    encoding: 'utf8',
  });
  if (resultado.status !== 0) {
    // Errores que --fix no arregla: se informan, no se bloquea (la puerta de calidad los frena antes del PR).
    process.stderr.write(`[format] eslint dejó problemas en ${relativo}:\n${resultado.stdout ?? ''}${resultado.stderr ?? ''}`);
  }
} catch (error) {
  process.stderr.write(`[format] no se pudo formatear: ${error instanceof Error ? error.message : String(error)}\n`);
}
process.exit(0);
