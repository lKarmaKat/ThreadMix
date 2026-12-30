// Seul module qui dépend des données internes de React : à adapter si Twitch change.
import type { ChatMessage } from '../core/types';

export const LINE_SELECTOR = '.chat-line__message';

const MAX_DEPTH = 20;

interface Fiber {
  memoizedProps?: { message?: RawMessage };
  return?: Fiber | null;
}

interface RawMessage {
  id?: unknown;
  timestamp?: unknown;
  reply?: { parentMsgId?: unknown; threadParentMsgId?: unknown } | null;
}

export function readMessage(line: Element): ChatMessage | null {
  const key = Object.keys(line).find((k) => k.startsWith('__reactFiber$'));
  if (!key) return null;

  let fiber: Fiber | null | undefined = (line as unknown as Record<string, Fiber>)[key];
  for (let depth = 0; fiber && depth < MAX_DEPTH; depth++, fiber = fiber.return) {
    const raw = fiber.memoizedProps?.message;
    if (raw && typeof raw.id === 'string') return toChatMessage(raw.id, raw);
  }
  return null;
}

function toChatMessage(id: string, raw: RawMessage): ChatMessage {
  const message: ChatMessage = { id, timestamp: Number(raw.timestamp) || Date.now() };
  const parentId = raw.reply?.parentMsgId;
  if (typeof parentId === 'string') {
    const rootId = raw.reply?.threadParentMsgId;
    message.reply = { parentId, rootId: typeof rootId === 'string' ? rootId : parentId };
  }
  return message;
}
