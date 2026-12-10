import React from 'react';
import { Mic2 } from 'lucide-react';
import LogsTable from '@/components/LogsTable';

export default function VoiceLogsPage() {
  return (
    <LogsTable
      category="voice"
      title="Voice Logs"
      description="Consulta exclusivamente os eventos da categoria de voz."
      icon={<Mic2 size={20} />}
      breadcrumb={"voz"}
      emptyText="Ainda não existem registos de voz."
    />
  );
}
