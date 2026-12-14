/**
 * Setup de Vitest. jsdom no implementa `window.scrollTo` y lo anuncia con un error en consola en
 * cada navegación (ScrollRestoration de React Router lo llama, spec 12). En los tests el scroll no
 * importa: un doble vacío basta. En el entorno `node` (tests del domain) no hay `window`.
 */
if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
}
