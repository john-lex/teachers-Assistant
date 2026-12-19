import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../src/context/AuthContext';
import { DashboardPage } from '../src/pages/DashboardPage';
import { dashboardService } from '../src/services/dashboard.service';
import { tasksService } from '../src/services/tasks.service';

function renderDashboard() {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('DashboardPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el saludo del docente, contadores KPI y tareas pendientes', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: /hola, prof\. laura martínez/i })).toBeInTheDocument();
    expect(screen.getByText('Clases activas')).toBeInTheDocument();
    expect(screen.getByText('Salones habilitados')).toBeInTheDocument();
    expect(screen.getAllByText('Estudiantes').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Registrados en tu cuenta')).toBeInTheDocument();
    expect(screen.getAllByText('Tareas pendientes').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Subir guía de fracciones para 5B')).toBeInTheDocument();
  });

  it('permite completar una tarea pendiente desde el dashboard', async () => {
    const updateSpy = vi.spyOn(tasksService, 'updateTask').mockResolvedValue({
      id: 1,
      title: 'Subir guía de fracciones para 5B',
      due_date: '2026-12-19',
      completed: true,
    });

    renderDashboard();

    const taskLabel = await screen.findByText('Subir guía de fracciones para 5B');
    const checkbox = taskLabel.closest('label')?.querySelector('input[type="checkbox"]');
    expect(checkbox).not.toBeNull();
    fireEvent.click(checkbox!);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(1, expect.objectContaining({ completed: true }));
    });
  });

  it('muestra ErrorView con Reintentar ante fallo de red y recupera al reintentar', async () => {
    const spy = vi
      .spyOn(dashboardService, 'getDashboard')
      .mockRejectedValueOnce(new Error('Fallo temporal de red'))
      .mockResolvedValueOnce({
        teacher_name: 'Prof. Laura Martínez',
        classes: 3,
        students: 7,
        pending: 2,
      });

    renderDashboard();

    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo temporal de red');
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }));

    expect(await screen.findByRole('heading', { name: /hola, prof\. laura martínez/i })).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
