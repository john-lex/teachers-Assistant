import { describe, expect, it } from 'vitest';
import {
  isSafeHttpUrl,
  isValidEmail,
  isValidPassword,
  validateGradeScore,
  validateInstitutionScale,
} from '../src/utils/validators';

describe('validators', () => {
  it('valida correos electrónicos correctamente', () => {
    expect(isValidEmail('docente@teacherassistant.edu.co')).toBe(true);
    expect(isValidEmail('correo-invalido')).toBe(false);
    expect(isValidEmail('sin@dominio')).toBe(false);
  });

  it('valida complejidad mínima de contraseña', () => {
    expect(isValidPassword('Docente2026*')).toBe(true);
    expect(isValidPassword('debil123')).toBe(false);
    expect(isValidPassword('SinSimbolo2026')).toBe(false);
  });

  it('acepta únicamente URLs http/https y rechaza esquemas peligrosos', () => {
    expect(isSafeHttpUrl('https://educacion.gov.co/guia.pdf')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:8000/docs')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
  });

  it('valida rangos de escala por institución', () => {
    expect(validateInstitutionScale(1.0, 5.0, 3.0)).toBeNull();
    expect(validateInstitutionScale(-1, 5.0, 3.0)).not.toBeNull();
    expect(validateInstitutionScale(5.0, 5.0, 5.0)).not.toBeNull();
    expect(validateInstitutionScale(1.0, 5.0, 5.5)).not.toBeNull();
  });

  it('valida calificación dentro de escala', () => {
    expect(validateGradeScore(3.5, 1.0, 5.0)).toBe(true);
    expect(validateGradeScore(0.9, 1.0, 5.0)).toBe(false);
    expect(validateGradeScore(5.1, 1.0, 5.0)).toBe(false);
  });
});
