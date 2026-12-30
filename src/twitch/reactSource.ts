// Seul module qui dépend des données internes de React : à adapter si Twitch change.
import type { ChatMessage, Visibility } from '../core/types';

export const LINE_SELECTOR = '.chat-line__message, .chat-line__message--deleted-notice';

const MAX_DEPTH = 20;

interface Fiber {
  memoizedProps?: { message?: RawMessage };
  return?: Fiber | null;
}

interface RawMessage {
  id?: unknown;
  timestamp?: unknown;
  messageBody?: unknown;
  deleted?: unknown;
  banned?: unknown;
  user?: { userDisplayName?: unknown; userLogin?: unknown; color?: unknown } | null;
  reply?: {
    parentMsgId?: unknown;
    threadParentMsgId?: unknown;
    parentDisplayName?: unknown;
    parentMessageBody?: unknown;
    parentDeleted?: unknown;
    threadParentDisplayName?: unknown;
  } | null;
}

export function readMessage(line: HTMLElement): ChatMessage | null {
  const key = Object.keys(line).find((k) => k.startsWith('__reactFiber$'));
  if (!key) return null;

  let fiber: Fiber | null | undefined = (line as unknown as Record<string, Fiber>)[key];
  for (let depth = 0; fiber && depth < MAX_DEPTH; depth++, fiber = fiber.return) {
    const raw = fiber.memoizedProps?.message;
    if (raw && typeof raw.id === 'string') return toChatMessage(raw.id, raw, line);
  }
  return null;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

function toChatMessage(id: string, raw: RawMessage, line: HTMLElement): ChatMessage {
  const message: ChatMessage = {
    id,
    timestamp: Number(raw.timestamp) || Date.now(),
    author: text(raw.user?.userDisplayName) || text(raw.user?.userLogin),
    authorLogin: text(raw.user?.userLogin) || undefined,
    authorColor: text(raw.user?.color) || undefined,
    text: text(raw.messageBody),
    visibility: visibilityOf(raw, line),
  };
  const reply = raw.reply;
  if (reply && typeof reply.parentMsgId === 'string') {
    const parentId = reply.parentMsgId;
    message.reply = {
      parentId,
      rootId: text(reply.threadParentMsgId) || parentId,
      parentAuthor: text(reply.parentDisplayName),
      parentText: typeof reply.parentMessageBody === 'string' ? reply.parentMessageBody : null,
      parentDeleted: reply.parentDeleted === true,
      rootAuthor: text(reply.threadParentDisplayName) || text(reply.parentDisplayName),
    };
  }
  return message;
}

function visibilityOf(raw: RawMessage, line: HTMLElement): Visibility {
  // BetterTTV garde le texte et atténue la ligne, ou la masque selon son réglage.
  if (line.classList.contains('bttv-chat-line-deleted')) {
    return line.style.display === 'none' ? 'hidden' : 'dimmed';
  }
  return raw.deleted || raw.banned ? 'hidden' : 'visible';
}
