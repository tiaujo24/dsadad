# Discord Logs — Bot de Monitorização, Moderação e Segurança

Bot oficial de Discord para integração em tempo real com o painel **Discord Logs — Server Monitor**, concebido em Node.js e TypeScript com **discord.js v14** e **@supabase/supabase-js**.

Adapta-se estritamente ao esquema PostgreSQL existente — sem alterações ao frontend nem ao schema.

---

## 🚀 Funcionalidades Completas

### 📋 Sistema de Logs (6 categorias estritas)
| Categoria | Eventos |
|---|---|
| `messages` | `message_delete`, `message_edit`, `message_create` (opcional) |
| `members` | `member_join`, `member_leave`, `member_update` (nick/avatar) |
| `voice` | `voice_join`, `voice_leave`, `voice_move`, `voice_mute`, `voice_deafen` |
| `moderation` | `member_ban`, `member_unban`, `member_kick`, `member_timeout`, `member_untimeout`, `channel_purge` |
| `roles` | `role_create`, `role_update`, `role_delete`, `role_assign`, `role_remove` |
| `channels` | `channel_create`, `channel_update`, `channel_delete` |

### 🛡️ Módulos de Segurança
| Módulo | Descrição |
|---|---|
| **Anti-Raid** | Deteção de entrada em massa (>8 em 15s) e spam coordenado de conteúdo idêntico por múltiplas contas |
| **Anti-Nuke** | Deteção de ações destrutivas em massa (>3 em 20s): exclusão de canais, cargos, etc. |
| **Anti-Spam** | Flood de mensagens (>5 em 4s), mensagens duplicadas e convites não autorizados |
| **Anti-Phishing** | Deteção de links de burla/phishing imitando Discord, Steam, etc. |
| **Filtro NSFW** | Bloqueia domínios adultos e termos explícitos em canais não-NSFW |
| **Canal Isco (Honeypot)** | Canal armadilha: qualquer mensagem resulta em banimento imediato |
| **Quarentena de Bots** | Novos bots não adicionados pelo Owner são colocados em quarentena ou expulsos |
| **Anti-Roubo de Identidade** | Deteção de imitação de nomes de Staff com timeout e reset de nickname |
| **Anti-Webhook** | Remove webhooks criados por utilizadores não-administradores |
| **Monitor de Staff** | Alertas de elevação de privilégios de Administrador para membros ou cargos |
| **Avaliação de Risco** | Pontuação de risco (0-100) para novos membros com base em idade da conta, avatar e username |

### ⚔️ Comandos de Moderação e Utilidade
| Slash | Prefixo | Descrição |
|---|---|---|
| `/ban` | `!ban` | Bane membro com verificação de hierarquia |
| `/unban` | `!unban` | Desbane utilizador por ID |
| `/kick` | `!kick` | Expulsa membro com verificação de hierarquia |
| `/timeout` | `!timeout` | Aplica timeout em minutos |
| `/untimeout` | `!untimeout` | Remove timeout do membro |
| `/limpar quantidade` | `!limpar <N>` | Apaga N mensagens do canal |
| `/limpar usuario` | `!limpar usuario @user` | Apaga mensagens de um utilizador específico |
| `/limpar tudo` | `!limpar tudo` | Purga completa (membros, mods e bots) |
| `/userinfo` | `!userinfo` | Informação detalhada de um utilizador |
| `/serverinfo` | `!serverinfo` | Estatísticas e info do servidor |
| `/diagnostico` | `!diagnostico` | Estado dos módulos de segurança e encriptação |

### 🔒 Encriptação (AES-256-GCM)
- Campos sensíveis do `payload` (ex: `content`) são encriptados em repouso **dentro da coluna JSONB** — sem alterar o schema.
- Utiliza `crypto` nativo do Node.js com IV de 12 bytes aleatórios e Auth Tag para integridade garantida.
- Apenas campos marcados como sensíveis são encriptados; os restantes permanecem legíveis para o dashboard.
- Configurado via `ENCRYPTION_KEY` no `.env`.

### 📡 Fila Resiliente de Logs
- **Batching**: envio de lotes de até 50 eventos a cada 1.5s.
- **Retry automático** com recolocação em fila em caso de falha de rede.
- **Graceful shutdown**: drena toda a fila antes de encerrar o processo.
- Capacidade máxima de 5000 eventos em buffer.

---

## 🛠️ Instalação e Configuração

### 1. Instalar Dependências
```bash
cd discord-bot
npm install
```

### 2. Configurar o `.env`
```bash
cp .env.example .env
```
Preencha as variáveis obrigatórias:
```env
DISCORD_TOKEN=seu_bot_token
CLIENT_ID=seu_client_id
GUILD_ID=id_do_servidor_de_testes
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key

# Opcional — Encriptação AES-256-GCM
ENCRYPTION_KEY=chave_secreta_de_32_bytes

# Opcional — Módulos de Segurança
HONEYPOT_CHANNEL_ID=id_do_canal_isco
QUARANTINE_ROLE_ID=id_do_cargo_de_quarentena
STAFF_ROLE_IDS=id_cargo_mod,id_cargo_admin
```

### 3. Configurar o Discord Developer Portal
Aceda a [discord.com/developers](https://discord.com/developers/applications):

**Privileged Gateway Intents** (menu Bot):
- ✅ **Server Members Intent**
- ✅ **Message Content Intent**

**Permissões do Bot** (OAuth2 URL Generator):
- `View Audit Log`, `Manage Roles`, `Manage Channels`, `Kick Members`, `Ban Members`
- `Moderate Members`, `Manage Messages`, `View Channels`, `Send Messages`, `Read Message History`
- `Manage Webhooks`

### 4. Registar Comandos Slash
```bash
npm run deploy-commands
```

### 5. Iniciar o Bot
```bash
# Modo Desenvolvimento
npm run dev

# Modo Produção
npm run build
npm start
```

---

## 📂 Estrutura de Ficheiros

```
discord-bot/
├── src/
│   ├── index.ts                          # Ponto de entrada (Intents, handlers)
│   ├── deployCommands.ts                 # Registo de Slash Commands
│   ├── config/
│   │   └── env.ts                        # Configuração e validação do .env
│   ├── types/
│   │   ├── database.ts                   # Schema estrito da tabela discord_log_events
│   │   └── command.ts                    # Interface Command
│   ├── services/
│   │   ├── supabase.ts                   # Cliente Supabase (service_role)
│   │   ├── logQueue.ts                   # Fila resiliente com batching, retry e encriptação
│   │   ├── encryption.ts                 # AES-256-GCM: encrypt, decrypt, sanitizePayload
│   │   └── security/
│   │       ├── index.ts                  # Orquestradores de segurança
│   │       ├── antiRaid.ts               # Anti-Raid (entradas e spam coordenado)
│   │       ├── antiNuke.ts               # Anti-Nuke (ações destrutivas em massa)
│   │       ├── antiSpam.ts               # Anti-Spam (flood, duplicados, convites)
│   │       ├── antiPhishing.ts           # Deteção de links de burla
│   │       ├── nsfwFilter.ts             # Filtro de conteúdo explícito
│   │       ├── honeypot.ts               # Canal isco (auto-ban)
│   │       ├── botQuarantine.ts          # Quarentena de bots não autorizados
│   │       ├── antiImpersonation.ts      # Anti-roubo de identidade de Staff
│   │       ├── antiWebhook.ts            # Remoção de webhooks não autorizados
│   │       ├── staffMonitor.ts           # Monitor de elevação de privilégios
│   │       └── riskAssessment.ts         # Pontuação de risco de novos membros
│   ├── utils/
│   │   ├── auditLog.ts                   # Consulta de Audit Log com fallback
│   │   └── hierarchy.ts                  # Validação de hierarquia de cargos
│   ├── commands/
│   │   ├── index.ts                      # Registo de todos os comandos
│   │   ├── moderation/
│   │   │   ├── ban.ts                    # /ban e !ban
│   │   │   ├── unban.ts                  # /unban e !unban
│   │   │   ├── kick.ts                   # /kick e !kick
│   │   │   ├── timeout.ts                # /timeout e !timeout
│   │   │   ├── untimeout.ts              # /untimeout e !untimeout
│   │   │   └── limpar.ts                 # /limpar e !limpar (quantidade/usuario/tudo)
│   │   └── general/
│   │       ├── userinfo.ts               # /userinfo e !userinfo
│   │       ├── serverinfo.ts             # /serverinfo e !serverinfo
│   │       └── diagnostico.ts            # /diagnostico e !diagnostico
│   └── events/
│       ├── index.ts                      # Registo de todos os listeners
│       ├── messages/
│       │   ├── messageCreate.ts          # Logs + pipeline de segurança
│       │   ├── messageDelete.ts          # Log com deteção de moderador
│       │   └── messageUpdate.ts          # Log antes/depois
│       ├── members/
│       │   ├── guildMemberAdd.ts         # Log + segurança de entrada
│       │   ├── guildMemberRemove.ts      # Log de saída
│       │   └── guildMemberUpdate.ts      # Log nick/avatar + timeout + staff monitor
│       ├── voice/
│       │   └── voiceStateUpdate.ts       # Logs de voz
│       ├── moderation/
│       │   ├── guildBanAdd.ts            # Log de banimento
│       │   └── guildBanRemove.ts         # Log de desbanimento
│       ├── roles/
│       │   ├── roleCreate.ts             # Log de criação de cargo
│       │   ├── roleUpdate.ts             # Log de edição + staff monitor
│       │   └── roleDelete.ts             # Log + anti-nuke
│       └── channels/
│           ├── channelCreate.ts          # Log de criação
│           ├── channelUpdate.ts          # Log de edição
│           ├── channelDelete.ts          # Log + anti-nuke
│           └── webhooksUpdate.ts         # Anti-webhook
├── .env.example                          # Template de variáveis de ambiente
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔐 Notas de Segurança

| Aspeto | Detalhe |
|---|---|
| **Encriptação em repouso** | AES-256-GCM nos campos sensíveis do JSONB `payload` |
| **Encriptação em trânsito** | TLS obrigatório entre o bot e o Supabase |
| **Chave mestra** | Apenas em `.env` / variável de ambiente — nunca exposta em código |
| **Service Role Key** | Usada apenas no bot (backend); nunca exposta ao frontend |
| **Sem E2E real** | O Discord não oferece encriptação ponta-a-ponta; a encriptação aplicada é do bot para o banco |
| **Menor privilégio** | Apenas os Intents e permissões estritamente necessárias |

---

## 🚨 Variáveis de Ambiente Completas

Consulte [.env.example](.env.example) para a referência completa e comentada.

---

## 📊 Integração com o Dashboard

O site **Discord Logs — Server Monitor** continua intacto e consome automaticamente os novos eventos.

Eventos de segurança aparecem em:
- **Moderation Logs**: `channel_purge`, `security_anti_raid`, `security_anti_nuke`, `security_honeypot`, `security_bot_quarantine`
- **Members Logs**: `member_risk_assessed`
- **Roles Logs**: `security_staff_escalation`
