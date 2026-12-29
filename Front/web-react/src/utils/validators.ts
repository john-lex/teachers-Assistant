const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOCUMENT_REGEX = /^[A-Za-z0-9-]{4,40}$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,128}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isRequiredText(value: string): boolean {
  return value.trim().length > 0;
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

export function isOptionalSafeHttpUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || !rawUrl.trim()) {
    return true;
  }
  return isSafeHttpUrl(rawUrl);
}

export function validateDocumentNumber(doc: string): string | null {
  const trimmed = doc.trim();
  if (!trimmed) {
    return null;
  }
  if (!DOCUMENT_REGEX.test(trimmed)) {
    return 'El documento debe tener entre 4 y 40 caracteres (letras, números o guion).';
  }
  return null;
}

export function validateIsoDate(dateStr: string): boolean {
  const match = ISO_DATE_REGEX.exec(dateStr.trim());
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function validateClassroomInput(name: string, grade: string): string | null {
  const n = name.trim();
  const g = grade.trim();
  if (!n || n.length > 150) {
    return 'El nombre de la clase es obligatorio (máximo 150 caracteres).';
  }
  if (!g || g.length > 50) {
    return 'El grado es obligatorio (máximo 50 caracteres).';
  }
  return null;
}

export function validateMaterialInput(title: string, url: string, content: string): string | null {
  const t = title.trim();
  const u = url.trim();
  const c = content.trim();
  if (!t || t.length > 200) {
    return 'El título del material es obligatorio (máximo 200 caracteres).';
  }
  if (!u && !c) {
    return 'Agrega un enlace válido (http/https) o contenido de estudio.';
  }
  if (u && !isSafeHttpUrl(u)) {
    return 'La URL debe iniciar estrictamente con http:// o https://.';
  }
  return null;
}

export function validateAiMinutes(minutes: number): string | null {
  if (!Number.isInteger(minutes) || minutes < 15 || minutes > 180) {
    return 'La duración debe ser un entero entre 15 y 180 minutos.';
  }
  return null;
}
