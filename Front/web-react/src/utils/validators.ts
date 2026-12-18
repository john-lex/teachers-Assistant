const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password);
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateInstitutionScale(
  scaleMin: number,
  scaleMax: number,
  passingScore: number,
): string | null {
  if (!Number.isFinite(scaleMin) || !Number.isFinite(scaleMax) || !Number.isFinite(passingScore)) {
    return 'Los valores de escala deben ser números válidos.';
  }
  if (scaleMin < 0) {
    return 'La nota mínima no puede ser negativa.';
  }
  if (scaleMin >= scaleMax) {
    return 'La nota mínima debe ser menor que la nota máxima.';
  }
  if (passingScore <= scaleMin || passingScore > scaleMax) {
    return 'La nota aprobatoria debe ser mayor que la mínima y menor o igual a la máxima.';
  }
  return null;
}

export function validateGradeScore(score: number, scaleMin: number, scaleMax: number): boolean {
  if (!Number.isFinite(score)) {
    return false;
  }
  return score >= scaleMin && score <= scaleMax;
}
