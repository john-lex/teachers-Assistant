export type InstitutionShift = 'MANANA' | 'TARDE' | 'UNICA';

export interface Institution {
  id: number;
  teacher_id?: number;
  name: string;
  shift: InstitutionShift;
  scale_min: number;
  scale_max: number;
  passing_score: number;
  color_hex: string;
  courses_count?: number;
  students_count?: number;
}

export interface InstitutionPayload {
  name: string;
  shift: InstitutionShift;
  scale_min: number;
  scale_max: number;
  passing_score: number;
  color_hex: string;
}

export type GlobalInstitutionFilter = 'ALL' | number;
