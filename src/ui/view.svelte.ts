import type { GraphLayout } from '../core/graphLayout';
import type { ChatMessage } from '../core/types';

export interface Dot {
  id: string;
  color: string;
  label: string;
}

export const view = $state({
  total: 0,
  graphOpen: false,
  graph: null as GraphLayout | null,
  dots: [] as Dot[],
  open: null as { id: string; color: string; messages: ChatMessage[] } | null,
});
