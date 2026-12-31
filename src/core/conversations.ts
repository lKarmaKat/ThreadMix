import type { GraphConversation } from './graphLayout';
import type { ChatMessage, Visibility } from './types';

export const COLORS = [
  '#a970ff', '#00c8af', '#ff8a3d', '#ff5c93',
  '#3aa0ff', '#e6c229', '#7bd33c', '#087088',
  '#985800', '#a82888', '#2848f8', '#d8b8f8',
  '#ff4d4d', '#f800f0', '#009000',
];

/**
 * Une conversation s'éteint après cette durée sans message, une fois tous ses messages
 * sortis du chat : ce qui est coloré à l'écran reste compté.
 */
export const IDLE_MS = 5 * 60_000;
/** Messages récents gardés pour retrouver l'origine d'une conversation qui démarre. */
const RECENT_LIMIT = 1000;
/** Au-delà, une conversation éteinte est oubliée. */
export const FORGET_MS = 30 * 60_000;

const SEVERITY: Record<Visibility, number> = { visible: 0, dimmed: 1, hidden: 2 };

interface Conversation {
  id: string;
  lastActivity: number;
  color: string | null;
  messages: Map<string, ChatMessage>;
}

export interface ConversationSummary {
  id: string;
  color: string;
  participants: number;
  count: number;
  lastActivity: number;
}

/**
 * Regroupe les messages par racine de fil et attribue les couleurs.
 * Une conversation éteinte garde sa couleur tant qu'aucune autre n'en a besoin.
 */
export class ConversationStore {
  private conversations = new Map<string, Conversation>();
  /** Identifiant d'un message vers la racine de sa conversation. */
  private roots = new Map<string, string>();
  private recent = new Map<string, ChatMessage>();
  /** Messages présents dans le chat au dernier balayage. */
  private displayed = new Set<string>();
  /** Messages déjà examinés : une mention ne se rattache pas après coup. */
  private examined = new WeakSet<ChatMessage>();
  /**
   * Écart entre l'horloge locale et les horodatages Twitch, estimé sur le message le plus frais.
   * Sans lui, un PC déréglé fausserait l'extinction des conversations.
   */
  private clockOffset = Infinity;

  addAll(messages: ChatMessage[], now: number): void {
    this.displayed = new Set(messages.map((message) => message.id));
    // L'écart et les messages d'abord : le premier lot commence par les plus anciens.
    for (const message of messages) {
      this.syncClock(message, now);
      this.remember(message);
    }
    for (const message of messages) this.add(message, now);
    this.forget(now - this.clockOffset);
  }

  add(message: ChatMessage, localNow: number): void {
    this.syncClock(message, localNow);
    const known = this.remember(message);
    const { reply } = message;
    if (!reply) {
      if (!this.examined.has(known)) this.addMention(known, localNow - this.clockOffset);
      this.examined.add(known);
      return;
    }
    if (reply.parentDeleted) this.restrict(reply.parentId, 'hidden');

    // La racine selon Twitch peut être une mention, déjà rangée dans une conversation.
    const conversationId = this.roots.get(reply.rootId) ?? reply.rootId;
    const conversation = this.conversations.get(conversationId);
    if (conversation?.messages.get(message.id) === known) return;

    const now = localNow - this.clockOffset;
    const target = conversation ?? {
      id: conversationId,
      lastActivity: message.timestamp,
      color: null,
      messages: new Map<string, ChatMessage>(),
    };
    this.conversations.set(conversationId, target);

    this.attach(target, reply.rootId, () => ({
      id: reply.rootId,
      timestamp: message.timestamp - 2,
      unseen: true,
      author: reply.rootAuthor,
      text: reply.parentId === reply.rootId ? reply.parentText : null,
      visibility: reply.parentId === reply.rootId && reply.parentDeleted ? 'hidden' : 'visible',
    }));
    if (reply.parentId !== reply.rootId) {
      this.attach(target, reply.parentId, () => ({
        id: reply.parentId,
        timestamp: message.timestamp - 1,
        unseen: true,
        author: reply.parentAuthor,
        text: reply.parentText,
        visibility: reply.parentDeleted ? 'hidden' : 'visible',
      }));
    }
    this.join(target, known, now);
  }

  /**
   * Rattache un « @pseudo » tapé à la main quand la personne citée vient d'écrire dans une
   * conversation. Une mention ne crée jamais de conversation.
   */
  private addMention(message: ChatMessage, now: number): void {
    if (this.roots.has(message.id) || !message.text) return;
    const names = new Set(
      [...message.text.matchAll(/@([\p{L}\p{N}_]+)/gu)].map((match) => match[1]!.toLowerCase()),
    );
    names.delete(message.author.toLowerCase());
    if (message.authorLogin) names.delete(message.authorLogin.toLowerCase());
    if (names.size === 0) return;

    let best: { conversation: Conversation; parent: ChatMessage } | undefined;
    for (const conversation of this.conversations.values()) {
      if (message.timestamp - conversation.lastActivity > IDLE_MS) continue;
      for (const parent of conversation.messages.values()) {
        if (parent.unseen) continue;
        const age = message.timestamp - parent.timestamp;
        const cited = [parent.author, parent.authorLogin].some(
          (name) => name && names.has(name.toLowerCase()),
        );
        // Le message cité le plus récent l'emporte.
        if (cited && age > 0 && age <= IDLE_MS && parent.timestamp > (best?.parent.timestamp ?? 0)) {
          best = { conversation, parent };
        }
      }
    }
    if (!best) return;
    message.mention = { parentId: best.parent.id, parentAuthor: best.parent.author };
    this.join(best.conversation, message, now);
  }

  private join(conversation: Conversation, message: ChatMessage, now: number): void {
    this.roots.set(message.id, conversation.id);
    conversation.messages.set(message.id, message);
    conversation.lastActivity = Math.max(conversation.lastActivity, message.timestamp);

    // Une conversation trop ancienne (historique) ne prend qu'une couleur libre.
    if (conversation.color === null) {
      conversation.color = this.pickColor(now, !this.isIdle(conversation, now));
    }
  }

  colorOf(messageId: string): string | null {
    const id = this.roots.get(messageId);
    return id === undefined ? null : (this.conversations.get(id)?.color ?? null);
  }

  conversationOf(messageId: string): string | null {
    return this.roots.get(messageId) ?? null;
  }

  /** Messages d'une conversation, du plus ancien au plus récent. */
  messagesOf(conversationId: string): ChatMessage[] {
    const messages = this.conversations.get(conversationId)?.messages.values() ?? [];
    return [...messages].sort((a, b) => a.timestamp - b.timestamp);
  }

  /** Conversations actives, les plus intéressantes d'abord. */
  active(localNow: number): ConversationSummary[] {
    const now = localNow - this.clockOffset;
    return [...this.conversations.values()]
      .filter((c) => c.color !== null && !this.isIdle(c, now))
      .map((c) => ({
        id: c.id,
        color: c.color!,
        participants: new Set([...c.messages.values()].map((m) => m.author)).size,
        count: c.messages.size,
        lastActivity: c.lastActivity,
      }))
      .sort(
        (a, b) =>
          b.participants - a.participants || b.lastActivity - a.lastActivity || b.count - a.count,
      );
  }

  /** Les conversations qui ont une couleur, pour le graphe. */
  graph(): GraphConversation[] {
    return [...this.conversations.values()]
      .filter((c) => c.color !== null)
      .map((c) => ({
        id: c.id,
        color: c.color!,
        messages: this.messagesOf(c.id).map((m) => {
          const parent = m.mention?.parentId ?? m.reply?.parentId;
          return {
            id: m.id,
            timestamp: m.timestamp,
            // Parent inconnu : rattacher à l'origine de la conversation.
            parentId: m.id === c.id ? undefined : parent && c.messages.has(parent) ? parent : c.id,
            faded: m.visibility !== 'visible',
            unseen: m.unseen === true,
          };
        }),
      }));
  }

  clear(): void {
    this.conversations.clear();
    this.roots.clear();
    this.recent.clear();
    this.displayed.clear();
  }

  /** Renvoie l'exemplaire conservé du message, à jour de ce que le chat laisse voir. */
  private remember(message: ChatMessage): ChatMessage {
    const known = this.recent.get(message.id);
    if (known) {
      this.restrict(message.id, message.visibility);
      return known;
    }
    const kept = { ...message };
    this.recent.set(message.id, kept);
    if (this.recent.size > RECENT_LIMIT) this.recent.delete(this.recent.keys().next().value!);

    // Il remplace la version reconstituée à partir d'une réponse.
    const conversation = this.conversations.get(this.roots.get(message.id) ?? '');
    const placeholder = conversation?.messages.get(message.id);
    if (placeholder) {
      if (SEVERITY[placeholder.visibility] > SEVERITY[kept.visibility]) {
        kept.visibility = placeholder.visibility;
      }
      conversation!.messages.set(message.id, kept);
    }
    return kept;
  }

  /** La visibilité ne revient jamais en arrière. */
  private restrict(messageId: string, visibility: Visibility): void {
    const conversation = this.conversations.get(this.roots.get(messageId) ?? '');
    for (const m of [this.recent.get(messageId), conversation?.messages.get(messageId)]) {
      if (m && SEVERITY[visibility] > SEVERITY[m.visibility]) m.visibility = visibility;
    }
  }

  private attach(conversation: Conversation, id: string, placeholder: () => ChatMessage): void {
    this.roots.set(id, conversation.id);
    if (!conversation.messages.has(id)) {
      conversation.messages.set(id, this.recent.get(id) ?? placeholder());
    }
  }

  private forget(now: number): void {
    for (const conversation of this.conversations.values()) {
      if (now - conversation.lastActivity <= FORGET_MS || !this.isIdle(conversation, now)) continue;
      for (const id of conversation.messages.keys()) this.roots.delete(id);
      this.conversations.delete(conversation.id);
    }
  }

  private isIdle(conversation: Conversation, now: number): boolean {
    if (now - conversation.lastActivity <= IDLE_MS) return false;
    return ![...conversation.messages.keys()].some((id) => this.displayed.has(id));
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
    const recyclable = COLORS.filter((color) => holders(color).every((c) => this.isIdle(c, now))).sort(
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
