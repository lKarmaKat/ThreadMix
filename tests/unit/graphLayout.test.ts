import { describe, expect, it } from 'vitest';
import { layoutGraph, type GraphConversation, type GraphMessage } from '../../src/core/graphLayout';

const message = (id: string, timestamp: number, parentId?: string): GraphMessage => ({
  id,
  timestamp,
  parentId,
  faded: false,
  unseen: false,
});
const conversation = (messages: GraphMessage[]): GraphConversation => ({
  id: messages[0]!.id,
  color: 'red',
  messages,
});
const lanes = (layout: ReturnType<typeof layoutGraph>) =>
  Object.fromEntries(layout.nodes.map((n) => [n.id, n.lane]));

describe('layoutGraph', () => {
  it('prolonge la ligne avec la première réponse', () => {
    const layout = layoutGraph([
      conversation([message('a', 1), message('b', 2, 'a'), message('c', 3, 'b')]),
    ]);
    expect(layout.lanes).toBe(1);
    expect(layout.rows).toBe(3);
  });

  it('bifurque à chaque réponse supplémentaire', () => {
    const layout = layoutGraph([
      conversation([
        message('a', 1),
        message('b', 2, 'a'),
        message('c', 3, 'a'),
        message('d', 4, 'b'),
        message('e', 5, 'c'),
      ]),
    ]);
    expect(lanes(layout)).toEqual({ a: 0, b: 0, c: 1, d: 0, e: 1 });
    expect(layout.conversations[0]!.chains[1]!.from).toEqual({ row: 0, lane: 0 });
  });

  it('sépare les conversations simultanées et réutilise les colonnes libérées', () => {
    const layout = layoutGraph([
      conversation([message('a', 1), message('b', 3, 'a')]),
      conversation([message('c', 2), message('d', 4, 'c')]),
      conversation([message('e', 5), message('f', 6, 'e')]),
    ]);
    expect(lanes(layout)).toMatchObject({ a: 0, c: 1, e: 0 });
    expect(layout.lanes).toBe(2);
  });
});
