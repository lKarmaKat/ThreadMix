import type { GraphLayout } from '../core/graphLayout';
import type { ChatMessage } from '../core/types';

export interface Dot {
  id: string;
  color: string;
  label: string;
}

/** `copy` : sa ligne peut être recopiée. `live` : elle est encore dans le chat. */
export type ShownMessage = ChatMessage & { copy: boolean; live: boolean };

export const view = $state({
  total: 0,
  graphOpen: false,
  graph: null as GraphLayout | null,
  dots: [] as Dot[],
  /** Conversation mise en avant par le survol de son point. */
  hovered: null as string | null,
  open: null as { id: string; color: string; messages: ShownMessage[] } | null,
});
