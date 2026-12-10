# Discord Logs — Server Monitor

Painel de administração web moderno, rápido e seguro para monitorização e auditoria de eventos de servidores Discord, construído com estética gaming/terminal escuro (estilo txAdmin), tons verde-teal e integração completa com base de dados Postgres / Bolt Database.

---

## ⚡ Tecnologias

- **Frontend:** React 18 + TypeScript + Vite
- **Estilos:** Tailwind CSS + CSS custom escrito (zero bibliotecas de UI externas)
- **Ícones:** [lucide-react](https://lucide.dev)
- **Base de Dados / Auth:** Bolt Database / Supabase (PostgreSQL + Auth + Edge Functions + Realtime)
- **Tipografia:** `DM Sans` (corpo) e `Space Grotesk` (títulos) via Google Fonts
- **Alias de Importação:** `@/` mapeado para `src/`

---

## 🎨 Design & Estética

- **Tema Dark:** Fundo `#080e18` com gradiente radial ambiente em tons verde/teal e azul.
- **Paleta de Cores:**
  - Verde-teal de marca: `#1ce0bd`, `#26ddb5`, `#27e4ba`
  - Azul de info: `#43adff`
  - Vermelho de remoção/alerta: `#ff5966`
  - Amarelo de alteração/edição: `#ffca3e`
  - Violeta para voz: `#855fff`
  - Neutros escuros: `#080e18`, `#0d1623`, `#111c2d`, `#162032`, bordas em `#1a2838` / `#223246`
- **Responsividade:** 6 colunas de estatísticas em desktop, 3 em tablet, 2 em mobile; sidebar colapsável com drawer em telas pequenas.

---

## 📑 Páginas & Secções

1. **Página de Login (`AuthPage`)**
   - Estilo txAdmin / FiveM com cabeçalho da comunidade "Ecos Urbanos".
   - Login por Email e Palavra-passe com toggle de visualização.
   - Botão "Login with Cfx.re" que aciona OAuth Discord.
   - Rodapé técnico com indicador de hosts e link para o servidor Discord.

2. **Página de Não Autorizado (`UnauthorizedPage`)**
   - Exibida quando um utilizador autenticado por Discord não consta na allow-list (`authorized_discord_accounts`).
   - Mensagem clara e botão para regressar ao login.

3. **Dashboard Principal**
   - **Overview:** 6 cartões de métricas em tempo real, 2 gráficos de atividade (placeholder até receber dados contínuos), e 3 painéis de eventos recentes, moderação e mensagens apagadas/editadas.
   - **Message Logs:** Tabela de eventos da categoria `messages` com busca, filtros de tipo e período, paginação e modal de detalhes.
   - **Member Logs:** Tabela exclusiva de eventos da categoria `members`.
   - **Voice Logs:** Tabela exclusiva de eventos da categoria `voice`.
   - **Moderation Logs:** Tabela de eventos da categoria `moderation` (bans, kicks, mutes, etc.).
   - **Role Logs:** Tabela de eventos da categoria `roles` (criação, edição e atribuição de cargos).
   - **Channel Logs:** Tabela de eventos da categoria `channels` (criação, alteração e remoção de canais).
   - **Settings (Definições):** Resumo do armazenamento e guia para ligação do Bot Discord externo.

4. **Modal de Detalhes do Evento (`EventModal`)**
   - Ícone ampliado com badge colorida, grelha com Utilizador, ID, Canal, ID do Canal, Actor, Data e Hora, nota de auditoria e bloco de código JSON formatado com o payload completo.

---

## 🚀 Como Iniciar o Projeto

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Cria um ficheiro `.env` baseado no `.env.example`:
```env
VITE_SUPABASE_URL=https://teu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=tua-chave-anon-publica
```

### 3. Aplicar a migração SQL na Base de Dados
Executa o ficheiro `supabase/migrations/001_discord_logs.sql` no SQL Editor do teu projeto Bolt Database ou Supabase.

Isto criará:
- `discord_log_events`: guarda todos os logs emitidos pelo bot.
- `discord_log_access_events`: auditoria de acessos e visualizações.
- `authorized_discord_accounts`: allow-list protegida para utilizadores Discord autorizados.
- Políticas completas de Row Level Security (RLS) e índices otimizados.

### 4. Implementar a Edge Function
Implementa a função Deno para validação de contas Discord:
```bash
supabase functions deploy check-discord-access
```

### 5. Iniciar em desenvolvimento
```bash
npm run dev
```

---

## 🤖 Como Ligar o Bot Discord (Exemplo de Inserção)

O painel lê diretamente da base de dados e atualiza em tempo real via PostgreSQL Changes. O teu bot Discord deve utilizar a chave privada `service_role` para inserir eventos:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Chave com permissão de escrita
);

// Exemplo: Registar mensagem enviada
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  await supabase.from('discord_log_events').insert({
    source: 'discord',
    category: 'messages',
    event_type: 'message_create',
    channel_id: message.channel.id,
    channel_name: message.channel.name,
    message_id: message.id,
    user_id: message.author.id,
    user_name: message.author.tag,
    user_avatar_url: message.author.displayAvatarURL(),
    occurred_at: new Date().toISOString(),
    payload: {
      content: message.content,
      attachments_count: message.attachments.size,
    },
  });
});
```

---

## 👤 Autorizar Utilizadores Discord na Allow-List

Para autorizar um membro da equipa a aceder via OAuth Discord, insere o seu Discord ID na tabela `authorized_discord_accounts`:

```sql
INSERT INTO public.authorized_discord_accounts (discord_user_id, display_name, is_active)
VALUES ('123456789012345678', 'Nome do Administrador', true);
```
