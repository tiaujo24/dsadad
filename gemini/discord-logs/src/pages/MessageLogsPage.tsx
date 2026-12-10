import React from 'react';
import { MessageSquare } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function MessageLogsPage() {
  return (
    <LogsTable
      category="messages"
      title="Message Logs"
      description="Consulta exclusivamente os eventos da categoria de mensagens."
      icon={<MessageSquare size={20} />}
      breadcrumb={"mensagens"}
      emptyText="Ainda não existem registos de mensagens."
    />
  );
}
