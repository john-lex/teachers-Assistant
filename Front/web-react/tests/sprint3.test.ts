import { afterEach, describe, expect, it, vi } from 'vitest';
import { setAccessToken } from '../src/services/apiClient';
import { materialsService } from '../src/services/materials.service';
import { buildAttendanceCsv, reportsService } from '../src/services/reports.service';
import { tasksService } from '../src/services/tasks.service';
import {
  isOptionalSafeHttpUrl,
  isRequiredText,
  isSafeHttpUrl,
} from '../src/utils/validators';

vi.mock('../src/config/env', () => ({
  env: {
    apiUrl: 'http://127.0.0.1:8000',
    useMock: false,
  },
}));

describe('Sprint 3 — Validadores ISO 27001', () => {
  it('permite únicamente esquemas http/https y rechaza URLs peligrosas', () => {
    expect(isSafeHttpUrl('https://es.khanacademy.org/math')).toBe(true);
    expect(isSafeHttpUrl('http://127.0.0.1:8000/docs')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isOptionalSafeHttpUrl('')).toBe(true);
    expect(isOptionalSafeHttpUrl(null)).toBe(true);
    expect(isOptionalSafeHttpUrl('javascript:void(0)')).toBe(false);
  });

  it('valida textos obligatorios ignorando espacios en blanco', () => {
    expect(isRequiredText('Guía de fracciones')).toBe(true);
    expect(isRequiredText('   ')).toBe(false);
  });
});

describe('Sprint 3 — Servicios de Tareas y Materiales con Bearer token', () => {
  afterEach(() => {
    setAccessToken(null);
    vi.restoreAllMocks();
  });

  it('envía Authorization Bearer al listar y actualizar tareas (/api/tasks)', async () => {
    setAccessToken('token-sprint-3');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ id: 10, title: 'Calificar taller', due_date: '2026-12-20', completed: false }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const tasks = await tasksService.listTasks(false);
    expect(tasks).toHaveLength(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:8000/api/tasks?completed=false');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-sprint-3');
  });

  it('maneja errores 401 y 422 al crear materiales (/api/classrooms/{id}/materials)', async () => {
    setAccessToken('token-expirado');
    vi.stubGlobal(
      'fetch',
      vi.fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ detail: 'Credenciales inválidas o vencidas' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ detail: [{ loc: ['body', 'url'], msg: 'URL scheme should be http or https' }] }),
            { status: 422, headers: { 'Content-Type': 'application/json' } },
          ),
        ),
    );

    await expect(materialsService.listMaterials(1)).rejects.toThrow('Credenciales inválidas o vencidas');
    await expect(
      materialsService.createMaterial(1, { title: 'Guía', description: null, url: 'ftp://bad', content: null }),
    ).rejects.toThrow('Datos inválidos: url: URL scheme should be http or https');
  });
});

describe('Sprint 3 — Reporte de Asistencia y Exportación CSV', () => {
  afterEach(() => {
    setAccessToken(null);
    vi.restoreAllMocks();
  });

  it('consulta el endpoint backend de reportes con Bearer token y genera CSV seguro', async () => {
    setAccessToken('token-reportes');
    const apiPayload = {
      classroom_id: 1,
      classroom_name: 'Álgebra 9A',
      from_date: '2026-12-12',
      to_date: '2026-12-20',
      total_records: 2,
      items: [
        {
          student_id: 1,
          student_name: 'Sofía Ramírez',
          email: 'sofia@edu.co',
          PRESENT: 0,
          ABSENT: 0,
          LATE: 1,
          EXCUSED: 0,
          total: 1,
          attendance_rate: 100,
        },
        {
          student_id: 2,
          student_name: '=Mateo Gómez',
          email: 'mateo@edu.co',
          PRESENT: 0,
          ABSENT: 1,
          LATE: 0,
          EXCUSED: 0,
          total: 1,
          attendance_rate: 0,
        },
      ],
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(apiPayload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const report = await reportsService.getClassroomAttendanceReport(1, 'Álgebra 9A', '2026-12-12', '2026-12-20');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:8000/api/classrooms/1/reports/attendance?from_date=2026-12-12&to_date=2026-12-20');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-reportes');
    expect(report.total_records).toBe(2);
    expect(report.items[0]).toMatchObject({ student_name: 'Sofía Ramírez', LATE: 1, PRESENT: 0, attendance_rate: 100 });
    expect(report.items[1]).toMatchObject({ ABSENT: 1, attendance_rate: 0 });

    const csv = buildAttendanceCsv(report);
    expect(csv).toContain('Estudiante,Correo,PRESENT,ABSENT,LATE,EXCUSED,Total,% Asistencia');
    expect(csv).toContain("'=Mateo Gómez,mateo@edu.co,0,1,0,0,1,0%");
  });
});
