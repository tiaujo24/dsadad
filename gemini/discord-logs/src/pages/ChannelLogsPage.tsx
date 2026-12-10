import React from 'react';
import { Hash } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function ChannelLogsPage() {
  return (
    <LogsTable
      category="channels"
      title="Channel Logs"
      description="Consulta exclusivamente os eventos da categoria de canais."
      icon={<Hash size={20} />}
      breadcrumb={"canais"}
      emptyText="Ainda não existem registos de canais."
    />
  );
}
