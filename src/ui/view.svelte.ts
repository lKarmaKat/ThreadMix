import type { ChatMessage } from '../core/types';

export interface Dot {
  id: string;
  color: string;
  label: string;
}

export const view = $state({
  total: 0,
  dots: [] as Dot[],
  open: null as { id: string; color: string; messages: ChatMessage[] } | null,
});
