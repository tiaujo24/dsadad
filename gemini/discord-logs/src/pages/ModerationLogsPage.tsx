import React from 'react';
import { ShieldAlert } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function ModerationLogsPage() {
  return (
    <LogsTable
      category="moderation"
      title="Moderation Logs"
      description="Consulta exclusivamente os eventos da categoria de moderação."
      icon={<ShieldAlert size={20} />}
      breadcrumb={"moderação"}
      emptyText="Ainda não existem registos de moderação."
    />
  );
}
