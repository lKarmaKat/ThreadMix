import type { ChatMessage } from './types';

export const COLORS = [
  '#a970ff', '#00c8af', '#ff8a3d', '#ff5c93',
  '#3aa0ff', '#e6c229', '#7bd33c', '#ff4d4d',
];

/** Durée sans message au bout de laquelle une conversation s'éteint. */
export const IDLE_MS = 5 * 60_000;

interface Conversation {
  lastActivity: number;
  color: string | null;
}

/**
 * Regroupe les messages par racine de fil et attribue les couleurs.
 * Une conversation éteinte garde sa couleur tant qu'aucune autre n'en a besoin.
 */
export class ConversationStore {
  private conversations = new Map<string, Conversation>();
  /** Identifiant d'un message vers la racine de sa conversation. */
  private roots = new Map<string, string>();

  add(message: ChatMessage, now: number): void {
    const { reply } = message;
    if (!reply || this.roots.has(message.id)) return;

    this.roots.set(message.id, reply.rootId);
    this.roots.set(reply.rootId, reply.rootId);

    let conversation = this.conversations.get(reply.rootId);
    if (!conversation) {
      conversation = { lastActivity: message.timestamp, color: null };
      this.conversations.set(reply.rootId, conversation);
    }
    conversation.lastActivity = Math.max(conversation.lastActivity, message.timestamp);

    // Une conversation trop ancienne (historique) ne prend qu'une couleur libre.
    if (conversation.color === null) {
      conversation.color = this.pickColor(now, !isIdle(conversation, now));
    }
  }

  colorOf(messageId: string): string | null {
    const root = this.roots.get(messageId);
    return root === undefined ? null : (this.conversations.get(root)?.color ?? null);
  }

  clear(): void {
    this.conversations.clear();
    this.roots.clear();
  }

  private pickColor(now: number, active: boolean): string | null {
    const owned = [...this.conversations.values()].filter((c) => c.color !== null);
    const free = COLORS.find((color) => !owned.some((c) => c.color === color));
    if (free) return free;
    if (!active) return null;

    const oldest = owned.sort((a, b) => a.lastActivity - b.lastActivity);
    const idle = oldest.find((c) => isIdle(c, now));
    if (idle) {
      const { color } = idle;
      idle.color = null;
      return color;
    }
    // Toutes les couleurs sont prises par des conversations actives : partager la moins utilisée.
    const uses = (color: string) => owned.filter((c) => c.color === color).length;
    return [...COLORS].sort((a, b) => uses(a) - uses(b))[0]!;
  }
}

function isIdle(conversation: Conversation, now: number): boolean {
  return now - conversation.lastActivity > IDLE_MS;
}
