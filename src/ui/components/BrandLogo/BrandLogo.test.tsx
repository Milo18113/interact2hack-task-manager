// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BrandLogo, LOGO_HEIGHT_PX, LOGO_MIN_WIDTH_PX } from './BrandLogo';

afterEach(cleanup);

// La ausencia de colores literales (D-01) la comprueba `npm run check:design` sobre todo src/;
// aquí no se lee el CSS porque Vitest no lo procesa en los tests.
describe('BrandLogo', () => {
  it('muestra el logotipo con su texto alternativo', () => {
    render(<BrandLogo />);
    const image = screen.getByRole('img', { name: 'Interact2Hack' });
    expect(image.getAttribute('src')).toMatch(/brand\/interact2hack-logo\.png$/);
    // Medidas intrínsecas de la proporción del brandboard (560 × 264): el logo no se deforma.
    expect(image.getAttribute('width')).toBe('560');
    expect(image.getAttribute('height')).toBe('264');
  });

  it('con variant="mark" usa el monograma I2H', () => {
    render(<BrandLogo variant="mark" />);
    const image = screen.getByRole('img', { name: 'Interact2Hack' });
    expect(image.getAttribute('src')).toMatch(/brand\/interact2hack-mark\.png$/);
  });

  it('muestra «Staff» como texto visible solo si se pide y solo con el logotipo completo', () => {
    const { rerender } = render(<BrandLogo />);
    expect(screen.queryByText('Staff')).toBeNull();

    rerender(<BrandLogo withStaffLabel />);
    expect(screen.getByText('Staff')).toBeTruthy();

    rerender(<BrandLogo variant="mark" withStaffLabel />);
    expect(screen.queryByText('Staff')).toBeNull();
  });

  it('entrega el alto al CSS como variable y el ancho resultante respeta el mínimo de 96 px', () => {
    const { container } = render(<BrandLogo />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--brand-alto')).toBe(`${LOGO_HEIGHT_PX}px`);
    // 560 × 264 con ese alto: el ancho no puede bajar del mínimo del brandboard.
    expect(Math.round((LOGO_HEIGHT_PX * 560) / 264)).toBeGreaterThanOrEqual(LOGO_MIN_WIDTH_PX);
  });
});
