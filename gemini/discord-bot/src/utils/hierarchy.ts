import { GuildMember } from 'discord.js';

export interface HierarchyCheckResult {
  canExecute: boolean;
  reason?: string;
}

/**
 * Valida a hierarquia de cargos entre o executor, o alvo e o bot
 */
export function checkHierarchy(
  moderator: GuildMember,
  target: GuildMember
): HierarchyCheckResult {
  const guild = moderator.guild;

  // Dono do servidor
  if (target.id === guild.ownerId) {
    return {
      canExecute: false,
      reason: 'Não é possível executar ações de moderação sobre o Dono do Servidor.',
    };
  }

  // Auto-moderação
  if (moderator.id === target.id) {
    return {
      canExecute: false,
      reason: 'Não podes executar esta ação sobre ti próprio.',
    };
  }

  // Moderação do próprio bot
  const botMember = guild.members.me;
  if (botMember && target.id === botMember.id) {
    return {
      canExecute: false,
      reason: 'Não podes usar o bot para executar ações sobre ele mesmo.',
    };
  }

  // Verifica se o moderador é o dono da guild (o dono pode tudo)
  if (moderator.id !== guild.ownerId) {
    if (moderator.roles.highest.position <= target.roles.highest.position) {
      return {
        canExecute: false,
        reason: 'O teu cargo mais alto é igual ou inferior ao do membro que tentas moderar.',
      };
    }
  }

  // Verifica se o próprio bot tem cargo superior ao alvo
  if (botMember) {
    if (botMember.roles.highest.position <= target.roles.highest.position) {
      return {
        canExecute: false,
        reason: 'O cargo do bot é igual ou inferior ao cargo do membro que tentas moderar.',
      };
    }
  }

  return { canExecute: true };
}
