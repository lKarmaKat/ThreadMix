import { mount } from 'svelte';
import { ANIMATION_MS, createColumnWidener, graphWidthFor } from './chatColumn';
import ConversationView from './ConversationView.svelte';
import Counter from './Counter.svelte';
import Graph from './Graph.svelte';
import { view } from './view.svelte';

const ROOM_SELECTOR = '.chat-room__content';
const LIST_SELECTOR = `${ROOM_SELECTOR} [class*="chat-list--"]`;

interface Actions {
  select: (id: string) => void;
  close: () => void;
  toggleGraph: () => void;
}

/**
 * Greffe le compteur au-dessus de la liste des messages, la conversation par-dessus et le graphe
 * à sa gauche. Les messages de Twitch ne sont pas modifiés.
 * `attach` est à rappeler : Twitch peut recréer le chat.
 */
export function createChatUi(actions: Actions) {
  const host = (name: string) => {
    const element = document.createElement('div');
    element.dataset.threadlineUi = name;
    return element;
  };
  const bar = host('counter');
  const panel = host('conversation');
  const graph = host('graph');
  mount(Counter, { target: bar, props: { select: actions.select, toggleGraph: actions.toggleGraph } });
  mount(ConversationView, { target: panel, props: { close: actions.close } });
  mount(Graph, { target: graph, props: { select: actions.select, close: actions.toggleGraph } });

  const column = createColumnWidener();
  const timing = `${ANIMATION_MS}ms ease`;
  // La largeur ne fait que croître tant que le volet est ouvert, pour que la vidéo ne saute pas.
  let width = 0;
  let contentWidth = 0;

  return {
    /** La fenêtre a changé : la position et la largeur du chat sont à remesurer. */
    remeasure: column.reset,
    attach() {
      const room = document.querySelector<HTMLElement>(ROOM_SELECTOR);
      const list = document.querySelector<HTMLElement>(LIST_SELECTOR);
      width = view.graphOpen && list ? Math.max(width, graphWidthFor(view.graph?.lanes ?? 0)) : 0;
      const beside = column.update(width);
      contentWidth = width || contentWidth;
      if (!room || !list) return;
      if (bar.nextElementSibling !== list) list.before(bar);
      if (panel.parentElement !== list) list.append(panel);

      const parent = beside ? room : list;
      if (graph.parentElement !== parent) parent.append(graph);
      // Le volet reste affiché à largeur nulle quand il est fermé, pour pouvoir s'animer.
      graph.style.cssText = beside
        ? `position: absolute; inset: 0 auto 0 0; overflow: hidden; width: ${width}px;
           --threadline-graph-width: ${contentWidth}px;
           visibility: ${width ? 'visible' : 'hidden'};
           transition: width ${timing}, visibility ${timing};`
        : 'position: absolute; inset: 0; z-index: 5;';
      const padding = beside ? `${width}px` : '0px';
      room.style.transition = `padding-left ${timing}`;
      if (room.style.paddingLeft !== padding) room.style.paddingLeft = padding;
    },
  };
}
