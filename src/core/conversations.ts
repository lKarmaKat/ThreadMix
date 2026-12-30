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
  /**
   * Écart entre l'horloge locale et les horodatages Twitch, estimé sur le message le plus frais.
   * Sans lui, un PC déréglé fausserait l'extinction des conversations.
   */
  private clockOffset = Infinity;

  addAll(messages: ChatMessage[], now: number): void {
    // L'écart d'abord : le premier lot commence par les messages les plus anciens.
    for (const message of messages) this.syncClock(message, now);
    for (const message of messages) this.add(message, now);
  }

  add(message: ChatMessage, localNow: number): void {
    this.syncClock(message, localNow);
    const now = localNow - this.clockOffset;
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

  private syncClock(message: ChatMessage, now: number): void {
    this.clockOffset = Math.min(this.clockOffset, now - message.timestamp);
  }

  private pickColor(now: number, active: boolean): string | null {
    const owned = [...this.conversations.values()].filter((c) => c.color !== null);
    const free = COLORS.find((color) => !owned.some((c) => c.color === color));
    if (free) return free;
    if (!active) return null;

    // Recycler seulement une couleur dont tous les porteurs sont éteints, la plus ancienne d'abord.
    const holders = (color: string) => owned.filter((c) => c.color === color);
    const lastUse = (color: string) => Math.max(...holders(color).map((c) => c.lastActivity));
    const recyclable = COLORS.filter((color) => holders(color).every((c) => isIdle(c, now))).sort(
      (a, b) => lastUse(a) - lastUse(b),
    )[0];
    if (recyclable) {
      for (const c of holders(recyclable)) c.color = null;
      return recyclable;
    }
    // Toutes les couleurs sont prises par des conversations actives : partager la moins utilisée.
    return [...COLORS].sort((a, b) => holders(a).length - holders(b).length)[0]!;
  }
}

function isIdle(conversation: Conversation, now: number): boolean {
  return now - conversation.lastActivity > IDLE_MS;
}
