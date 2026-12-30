import { describe, expect, it } from 'vitest';
import { COLORS, ConversationStore, FORGET_MS, IDLE_MS } from '../../src/core/conversations';
import type { ChatMessage } from '../../src/core/types';

const NOW = 1_000_000_000;
const message = (id: string, timestamp = NOW, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  timestamp,
  author: id,
  text: `texte ${id}`,
  visibility: 'visible',
  ...extra,
});
const reply = (id: string, rootId: string, timestamp = NOW, parentId = rootId): ChatMessage =>
  message(id, timestamp, {
    reply: {
      parentId,
      rootId,
      parentAuthor: parentId,
      parentText: `texte ${parentId}`,
      parentDeleted: false,
      rootAuthor: rootId,
    },
  });

describe('ConversationStore', () => {
  it('ignore un message sans réponse', () => {
    const store = new ConversationStore();
    store.add(message('a'), NOW);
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

  it("reprend le message d'origine déjà vu dans le chat", () => {
    const store = new ConversationStore();
    store.add(message('a', NOW - 10, { text: 'question' }), NOW);
    store.add(reply('b', 'a'), NOW);
    expect(store.messagesOf('a').map((m) => m.text)).toEqual(['question', 'texte b']);
  });

  it('reconstitue un parent jamais vu, puis le remplace', () => {
    const store = new ConversationStore();
    store.add(reply('c', 'a', NOW, 'b'), NOW);
    expect(store.messagesOf('a').map((m) => [m.id, m.text])).toEqual([
      ['a', null],
      ['b', 'texte b'],
      ['c', 'texte c'],
    ]);
    store.add(message('a', NOW - 10), NOW);
    expect(store.messagesOf('a')[0]!.text).toBe('texte a');
  });

  it('ne revient jamais sur une suppression', () => {
    const store = new ConversationStore();
    store.add(reply('b', 'a'), NOW);
    store.add({ ...reply('b', 'a'), visibility: 'dimmed' }, NOW);
    store.add(reply('b', 'a'), NOW);
    expect(store.messagesOf('a')[1]!.visibility).toBe('dimmed');
  });

  it('classe les conversations actives par nombre de participants', () => {
    const store = new ConversationStore();
    store.add(reply('b', 'a'), NOW);
    store.add(reply('d', 'c'), NOW);
    store.add(reply('e', 'c'), NOW);
    expect(store.active(NOW).map((c) => [c.id, c.participants])).toEqual([['c', 3], ['a', 2]]);
    expect(store.active(NOW + IDLE_MS + 1)).toEqual([]);
  });

  it("compte une conversation tant qu'un de ses messages est dans le chat", () => {
    const store = new ConversationStore();
    const later = NOW + IDLE_MS + 1;
    store.addAll([reply('b', 'a')], NOW);
    store.addAll([reply('b', 'a'), message('x', later)], later);
    expect(store.active(later).map((c) => c.id)).toEqual(['a']);
    store.addAll([message('x', later)], later);
    expect(store.active(later)).toEqual([]);
  });

  it('rattache une mention à la conversation de la personne citée', () => {
    const store = new ConversationStore();
    store.add(message('a', NOW - 10), NOW);
    store.add(reply('b', 'a'), NOW);
    store.add(message('m', NOW + 10, { text: '@A moi perso' }), NOW + 10);
    expect(store.colorOf('m')).toBe(store.colorOf('a'));
    expect(store.messagesOf('a').at(-1)!.mention).toEqual({ parentId: 'a', parentAuthor: 'a' });
  });

  it("garde dans la conversation la réponse Twitch faite à une mention", () => {
    const store = new ConversationStore();
    store.add(reply('b', 'a'), NOW);
    store.add(message('m', NOW + 10, { text: '@b oui' }), NOW + 10);
    store.add(reply('r', 'm', NOW + 20), NOW + 20);
    expect(store.conversationOf('r')).toBe('a');
    expect(store.active(NOW + 20)).toHaveLength(1);
  });

  it('ignore une mention hors conversation en cours', () => {
    const store = new ConversationStore();
    store.add(message('seul', NOW - 10), NOW);
    store.add(reply('b', 'a'), NOW);
    store.add(message('m1', NOW + 10, { text: '@seul salut' }), NOW + 10);
    const late = NOW + IDLE_MS + 100;
    store.add(message('m2', late, { text: '@a tu es là ?' }), late);
    expect(store.colorOf('m1')).toBeNull();
    expect(store.colorOf('m2')).toBeNull();
  });

  it('ne rattache pas une mention après coup', () => {
    const store = new ConversationStore();
    const mention = message('m', NOW + 10, { text: '@a salut' });
    store.addAll([message('a'), mention], NOW + 10);
    store.addAll([message('a'), mention, reply('b', 'a', NOW + 20)], NOW + 20);
    expect(store.colorOf('m')).toBeNull();
  });

  it('oublie les conversations éteintes depuis longtemps', () => {
    const store = new ConversationStore();
    store.addAll([reply('b', 'a')], NOW);
    const later = NOW + FORGET_MS + 1;
    store.addAll([message('x', later)], later);
    expect(store.graph()).toEqual([]);
    expect(store.conversationOf('b')).toBeNull();
  });
});
