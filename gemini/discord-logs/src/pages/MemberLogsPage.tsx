import React from 'react';
import { Users } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function MemberLogsPage() {
  return (
    <LogsTable
      category="members"
      title="Member Logs"
      description="Consulta exclusivamente os eventos da categoria de membros."
      icon={<Users size={20} />}
      breadcrumb={"membros"}
      emptyText="Ainda não existem registos de membros."
    />
  );
}
