import { describe, expect, it } from 'vitest';
import {
  isSafeHttpUrl,
  isValidEmail,
  validateAiMinutes,
  validateClassroomInput,
  validateDocumentNumber,
  validateIsoDate,
  validateMaterialInput,
} from '../src/utils/validators';

describe('validators', () => {
  it('valida correos electrónicos correctamente', () => {
    expect(isValidEmail('docente@teacherassistant.edu.co')).toBe(true);
    expect(isValidEmail('correo-invalido')).toBe(false);
    expect(isValidEmail('sin@dominio')).toBe(false);
  });

  it('acepta únicamente URLs http/https y rechaza esquemas peligrosos', () => {
    expect(isSafeHttpUrl('https://educacion.gov.co/guia.pdf')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:8000/docs')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
  });

  it('valida documento opcional de estudiante', () => {
    expect(validateDocumentNumber('')).toBeNull();
    expect(validateDocumentNumber('104501-A')).toBeNull();
    expect(validateDocumentNumber('12')).not.toBeNull();
    expect(validateDocumentNumber('1045 01!')).not.toBeNull();
  });

  it('valida fechas ISO reales sin desbordamiento de calendario', () => {
    expect(validateIsoDate('2026-12-17')).toBe(true);
    expect(validateIsoDate('2026-02-29')).toBe(false);
    expect(validateIsoDate('2024-02-29')).toBe(true);
    expect(validateIsoDate('17/12/2026')).toBe(false);
  });

  it('valida campos de clases, materiales y duración IA', () => {
    expect(validateClassroomInput('Álgebra 9A', '9° Secundaria')).toBeNull();
    expect(validateClassroomInput('', '9°')).not.toBeNull();
    expect(validateMaterialInput('Guía 1', 'https://ejemplo.org', '')).toBeNull();
    expect(validateMaterialInput('Guía 2', '', 'Contenido de estudio')).toBeNull();
    expect(validateMaterialInput('Guía XSS', 'javascript:alert(1)', '')).not.toBeNull();
    expect(validateMaterialInput('Vacía', '', '')).not.toBeNull();
    expect(validateAiMinutes(45)).toBeNull();
    expect(validateAiMinutes(10)).not.toBeNull();
    expect(validateAiMinutes(200)).not.toBeNull();
  });
});
