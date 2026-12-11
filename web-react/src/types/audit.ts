export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE';

export interface AuditLog {
  id: number;
  table_name: string;
  record_id: number;
  action: AuditAction;
  previous_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  performed_by: number;
  performed_at: string;
}
