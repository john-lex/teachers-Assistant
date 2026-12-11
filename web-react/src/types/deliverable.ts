export type DeliverableCategory = 'ENTREGA_COLEGIO' | 'CLASE' | 'REUNION';
export type DeliverablePriority = 'ALTA' | 'MEDIA' | 'BAJA';
export type DeliverableStatus = 'PENDIENTE' | 'EN_PROGRESO' | 'ENTREGADO';

export interface Deliverable {
  id: number;
  teacher_id?: number;
  institution_id: number | null;
  institution_name?: string;
  institution_color?: string;
  title: string;
  description: string;
  category: DeliverableCategory;
  due_date: string;
  priority: DeliverablePriority;
  status: DeliverableStatus;
}
