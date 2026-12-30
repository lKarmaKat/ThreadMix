import { mount } from 'svelte';
import ConversationView from './ConversationView.svelte';
import Counter from './Counter.svelte';

const LIST_SELECTOR = '.chat-room__content [class*="chat-list--"]';

/**
 * Greffe le compteur au-dessus de la liste des messages et la conversation par-dessus.
 * Le chat de Twitch n'est pas modifié. `attach` est à rappeler : Twitch peut recréer le chat.
 */
export function createChatUi(actions: { select: (id: string) => void; close: () => void }) {
  const bar = document.createElement('div');
  const panel = document.createElement('div');
  bar.dataset.threadlineUi = 'counter';
  panel.dataset.threadlineUi = 'conversation';
  mount(Counter, { target: bar, props: { select: actions.select } });
  mount(ConversationView, { target: panel, props: { close: actions.close } });

  return {
    attach() {
      const list = document.querySelector<HTMLElement>(LIST_SELECTOR);
      if (!list) return;
      if (bar.nextElementSibling !== list) list.before(bar);
      if (panel.parentElement !== list) list.append(panel);
    },
  };
}
