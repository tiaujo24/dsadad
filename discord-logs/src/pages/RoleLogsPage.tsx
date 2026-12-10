import React from 'react';
import { Shield } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function RoleLogsPage() {
  return (
    <LogsTable
      category="roles"
      title="Role Logs"
      description="Consulta exclusivamente os eventos da categoria de cargos."
      icon={<Shield size={20} />}
      breadcrumb={"cargos"}
      emptyText="Ainda não existem registos de cargos."
    />
  );
}
