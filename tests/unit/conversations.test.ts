import { describe, expect, it } from 'vitest';
import { COLORS, ConversationStore, IDLE_MS } from '../../src/core/conversations';
import type { ChatMessage } from '../../src/core/types';

const NOW = 1_000_000_000;
const reply = (id: string, rootId: string, timestamp = NOW, parentId = rootId): ChatMessage => ({
  id,
  timestamp,
  reply: { parentId, rootId },
});

describe('ConversationStore', () => {
  it('ignore un message sans réponse', () => {
    const store = new ConversationStore();
    store.add({ id: 'a', timestamp: NOW }, NOW);
    expect(store.colorOf('a')).toBeNull();
  });

  it("colore la réponse et le message d'origine de la même couleur", () => {
    const store = new ConversationStore();
    store.add(reply('b', 'a'), NOW);
    store.add(reply('c', 'a', NOW, 'b'), NOW);
    expect(store.colorOf('a')).toBe(COLORS[0]);
    expect(store.colorOf('b')).toBe(COLORS[0]);
    expect(store.colorOf('c')).toBe(COLORS[0]);
  });

  it('donne une couleur différente à chaque conversation', () => {
    const store = new ConversationStore();
    store.add(reply('b', 'a'), NOW);
    store.add(reply('d', 'c'), NOW);
    expect(store.colorOf('d')).not.toBe(store.colorOf('b'));
  });

  it('réattribue la couleur de la conversation éteinte la plus ancienne', () => {
    const store = new ConversationStore();
    COLORS.forEach((_, i) => store.add(reply(`r${i}`, `root${i}`, NOW + i), NOW + i));
    const later = NOW + IDLE_MS + 100;
    store.add(reply('new', 'newRoot', later), later);
    expect(store.colorOf('new')).toBe(COLORS[0]);
    expect(store.colorOf('r0')).toBeNull();
    expect(store.colorOf('r1')).toBe(COLORS[1]);
  });

  it("partage une couleur quand toutes sont prises par des conversations actives", () => {
    const store = new ConversationStore();
    COLORS.forEach((_, i) => store.add(reply(`r${i}`, `root${i}`), NOW));
    store.add(reply('new', 'newRoot'), NOW);
    expect(COLORS).toContain(store.colorOf('new'));
    expect(store.colorOf('r0')).not.toBeNull();
  });

  it("ne prend pas la couleur d'une autre pour un vieux message d'historique", () => {
    const store = new ConversationStore();
    COLORS.forEach((_, i) => store.add(reply(`r${i}`, `root${i}`), NOW));
    store.add(reply('old', 'oldRoot', NOW - IDLE_MS - 1), NOW);
    expect(store.colorOf('old')).toBeNull();
  });

  it("éteint selon l'heure de Twitch même si le PC avance", () => {
    const store = new ConversationStore();
    const local = NOW + 2 * IDLE_MS;
    store.addAll(COLORS.map((_, i) => reply(`r${i}`, `root${i}`)), local);
    store.add(reply('new', 'newRoot'), local);
    expect(store.colorOf('new')).not.toBeNull();
  });

  it('ne recycle pas une couleur partagée avec une conversation active', () => {
    const store = new ConversationStore();
    COLORS.forEach((_, i) => store.add(reply(`r${i}`, `root${i}`, NOW + i), NOW + i));
    store.add(reply('shared', 'sharedRoot', NOW + 100), NOW + 100);
    const later = NOW + IDLE_MS + 50;
    store.add(reply('new', 'newRoot', later), later);
    expect(store.colorOf('shared')).toBe(COLORS[0]);
    expect(store.colorOf('new')).toBe(COLORS[1]);
  });
});
