#!/usr/bin/env node
// Verifica los criterios de diseño D-01, D-02 y D-03 de DESIGN.md §10 sobre src/.
// Sin dependencias a propósito: corre antes de que exista package.json y en CI
// sin instalar nada. Se engancha como `npm run check:design` en la Fase 3.
//
// Uso: node scripts/check-design.mjs [carpeta]   (por defecto: src)
// Sale con código 1 si encuentra violaciones.

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(process.argv[2] ?? 'src');

// El archivo de tokens es el único lugar donde pueden vivir valores literales (DESIGN.md §5).
const TOKENS_FILE = path.join('styles', 'tokens.css');

const EXTENSIONS = new Set(['.css', '.ts', '.tsx', '.js', '.jsx', '.html']);
const IGNORED_DIRS = new Set(['node_modules', 'dist', 'coverage']);

/** Cada regla devuelve los fragmentos de la línea que la violan. */
const RULES = [
  {
    id: 'D-01',
    description: 'Color literal fuera del archivo de tokens',
    find: (line) => line.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g) ?? [],
  },
  {
    id: 'D-02',
    description: 'font-family fuera del archivo de tokens',
    // Cubre CSS (font-family) y estilos en línea de React (fontFamily).
    find: (line) => line.match(/font-family|fontFamily/g) ?? [],
  },
  {
    id: 'D-03',
    description: 'border-radius que no usa var(--radio) ni var(--radio-circulo)',
    find: (line) => {
      const declarations = line.match(/(border-radius|borderRadius)\s*:\s*[^;},\n]+/g) ?? [];
      return declarations.filter(
        (declaration) => !/var\(--radio(-circulo)?\)/.test(declaration),
      );
    },
  },
];

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') return false;
    throw error;
  }
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) yield* walk(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      yield fullPath;
    }
  }
}

function isTokensFile(file) {
  return path.relative(ROOT, file) === TOKENS_FILE;
}

/** Quita comentarios de línea y de bloque de una línea para no marcar ejemplos en comentarios. */
function stripComments(line) {
  return line.replace(/\/\*.*?\*\//g, '').replace(/(^|[^:])\/\/.*$/, '$1');
}

async function main() {
  if (!(await exists(ROOT))) {
    console.log(`check:design · ${path.relative(process.cwd(), ROOT) || ROOT} no existe todavía; nada que revisar.`);
    return 0;
  }

  const violations = [];
  for await (const file of walk(ROOT)) {
    if (isTokensFile(file)) continue;
    const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
    lines.forEach((rawLine, index) => {
      const line = stripComments(rawLine);
      for (const rule of RULES) {
        for (const match of rule.find(line)) {
          violations.push({ rule, file, lineNumber: index + 1, match: match.trim() });
        }
      }
    });
  }

  if (violations.length === 0) {
    console.log('check:design · D-01, D-02 y D-03 sin violaciones.');
    return 0;
  }

  for (const { rule, file, lineNumber, match } of violations) {
    const relative = path.relative(process.cwd(), file);
    console.error(`${rule.id} · ${relative}:${lineNumber} · ${rule.description}: ${match}`);
  }
  console.error(`check:design · ${violations.length} violación(es).`);
  return 1;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error('check:design · error inesperado:', error);
    process.exit(2);
  });
