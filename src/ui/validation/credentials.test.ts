import { describe, expect, it } from 'vitest';
import { isPasswordLongEnough, isValidEmail, MIN_PASSWORD_LENGTH } from './credentials';

describe('isValidEmail', () => {
  it('acepta nombre@dominio.ext, también con espacios alrededor y subdominios', () => {
    expect(isValidEmail('ana.torres@ejemplo.edu')).toBe(true);
    expect(isValidEmail('  ana@usfq.edu.ec ')).toBe(true);
    expect(isValidEmail('ANA.TORRES@Ejemplo.EDU')).toBe(true);
  });

  it('rechaza lo que no tiene la forma nombre@dominio', () => {
    for (const bad of ['', 'ana', 'ana@', '@ejemplo.edu', 'ana@ejemplo', 'ana @ejemplo.edu', 'ana@@ejemplo.edu', 'ana@ejemplo..edu']) {
      expect(isValidEmail(bad), bad).toBe(false);
    }
  });
});

describe('isPasswordLongEnough', () => {
  it('exige al menos 8 caracteres (R3.3)', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8);
    expect(isPasswordLongEnough('1234567')).toBe(false);
    expect(isPasswordLongEnough('12345678')).toBe(true);
  });
});
