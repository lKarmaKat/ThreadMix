export interface GraphMessage {
  id: string;
  timestamp: number;
  parentId?: string;
  faded: boolean;
  unseen: boolean;
}

export interface GraphConversation {
  id: string;
  color: string;
  /** Du plus ancien au plus récent. */
  messages: GraphMessage[];
}

export interface GraphNode {
  id: string;
  conversationId: string;
  color: string;
  row: number;
  lane: number;
  faded: boolean;
}

export interface GraphChain {
  lane: number;
  /** Lignes des messages, dans l'ordre. */
  rows: number[];
  /** Point de départ d'une bifurcation. */
  from?: { row: number; lane: number };
}

export interface GraphLayout {
  rows: number;
  lanes: number;
  nodes: GraphNode[];
  conversations: { id: string; color: string; chains: GraphChain[] }[];
  times: { row: number; timestamp: number }[];
}

interface Chain {
  ids: string[];
  forkId?: string;
}

/**
 * Découpe une conversation en lignes : la première réponse à un message prolonge sa ligne,
 * chacune des suivantes ouvre une branche.
 */
function chainsOf(conversation: GraphConversation): Chain[] {
  const children = new Map<string, string[]>();
  const ids = new Set(conversation.messages.map((m) => m.id));
  const tops: string[] = [];
  for (const { id, parentId } of conversation.messages) {
    if (parentId !== undefined && parentId !== id && ids.has(parentId)) {
      children.set(parentId, [...(children.get(parentId) ?? []), id]);
    } else {
      tops.push(id);
    }
  }

  const chains: Chain[] = [];
  const seen = new Set<string>();
  const walk = (id: string, chain: Chain) => {
    if (seen.has(id)) return;
    seen.add(id);
    chain.ids.push(id);
    (children.get(id) ?? []).forEach((reply, index) => {
      if (index === 0) return walk(reply, chain);
      const fork: Chain = { ids: [], forkId: id };
      chains.push(fork);
      walk(reply, fork);
    });
  };
  for (const top of tops) {
    const chain: Chain = { ids: [] };
    chains.push(chain);
    walk(top, chain);
  }
  return chains.filter((c) => c.ids.length > 0);
}

/** Une ligne par message, du plus ancien en haut au plus récent en bas. */
export function layoutGraph(conversations: GraphConversation[]): GraphLayout {
  const ordered = conversations
    .flatMap((c) => c.messages)
    .sort((a, b) => a.timestamp - b.timestamp);
  const rowOf = new Map(ordered.map((m, row) => [m.id, row]));

  const chains = conversations
    .flatMap((conversation) =>
      chainsOf(conversation).map((chain) => {
        const rows = chain.ids.map((id) => rowOf.get(id)!).sort((a, b) => a - b);
        const forkRow = chain.forkId === undefined ? undefined : rowOf.get(chain.forkId)!;
        return { conversation, chain, rows, forkRow, start: forkRow ?? rows[0]!, end: rows.at(-1)! };
      }),
    )
    .sort((a, b) => a.start - b.start);

  // Chaque ligne prend la première colonne libre.
  const laneEnds: number[] = [];
  const laneOfMessage = new Map<string, number>();
  const placed = chains.map((item) => {
    let lane = laneEnds.findIndex((end) => end < item.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = item.end;
    for (const id of item.chain.ids) laneOfMessage.set(id, lane);
    return { ...item, lane };
  });

  const nodes = conversations.flatMap((c) =>
    c.messages.map((m) => ({
      id: m.id,
      conversationId: c.id,
      color: c.color,
      row: rowOf.get(m.id)!,
      lane: laneOfMessage.get(m.id)!,
      faded: m.faded,
    })),
  );

  const times: GraphLayout['times'] = [];
  let minute = -1;
  ordered.forEach((m, row) => {
    const current = Math.floor(m.timestamp / 60_000);
    if (m.unseen || current === minute) return;
    minute = current;
    times.push({ row, timestamp: m.timestamp });
  });

  return {
    rows: ordered.length,
    lanes: laneEnds.length,
    nodes,
    times,
    conversations: conversations.map((c) => ({
      id: c.id,
      color: c.color,
      chains: placed
        .filter((p) => p.conversation === c)
        .map((p) => ({
          lane: p.lane,
          rows: p.rows,
          from:
            p.chain.forkId === undefined
              ? undefined
              : { row: p.forkRow!, lane: laneOfMessage.get(p.chain.forkId)! },
        })),
    })),
  };
}
