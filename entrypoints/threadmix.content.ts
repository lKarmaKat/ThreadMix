import { ConversationStore } from '../src/core/conversations';
import { layoutGraph } from '../src/core/graphLayout';
import { channelFromPath } from '../src/twitch/channel';
import { LINE_SELECTOR, readMessage } from '../src/twitch/reactSource';
import { createChatUi, HIGHLIGHT_SELECTOR, ROOM_SELECTOR } from '../src/ui/chatUi';
import { archiveGoneLines, clearLines, hasLine, isLive, rememberLine } from '../src/ui/lineCopies';
import { onColoredLineClick } from '../src/ui/lineClick';
import { strings } from '../src/ui/strings';
import { installStripStyle, setFocus, setHovering, setStrip } from '../src/ui/strips';
import { view } from '../src/ui/view.svelte';

const MAX_DOTS = 8;
// Les seuls ajouts à traiter sans attendre.
const WATCHED_SELECTOR = `${LINE_SELECTOR}, ${HIGHLIGHT_SELECTOR}`;

const isWatched = (node: Node) =>
  node instanceof Element &&
  (node.matches(WATCHED_SELECTOR) || node.querySelector(WATCHED_SELECTOR) !== null);

export default defineContentScript({
  matches: ['*://www.twitch.tv/*'],
  // Les données React des lignes ne sont visibles que dans le contexte de la page.
  world: 'MAIN',
  main() {
    const store = new ConversationStore();
    let channel = channelFromPath(location.pathname);
    let scheduled = false;
    let openId: string | null = null;
    let lastIds: string[] = [];
    // Messages de la chaîne précédente, parfois encore affichés juste après le changement.
    let stale = new Set<string>();

    const applyHover = () => {
      const room = document.querySelector(ROOM_SELECTOR);
      if (room) setHovering(room, view.hovered !== null);
      for (const line of document.querySelectorAll<HTMLElement>(LINE_SELECTOR)) {
        if (line.closest('[data-threadmix-ui]')) continue;
        const message = view.hovered === null ? null : readMessage(line);
        setFocus(line, !!message && store.conversationOf(message.id) === view.hovered);
      }
    };

    const refreshView = () => {
      const active = store.active(Date.now());
      view.total = active.length;
      // Plus de compteur, donc plus de sortie de souris pour mettre fin au survol.
      if (active.length === 0) view.hovered = null;
      view.dots = active.slice(0, MAX_DOTS).map(({ id, color, count, participants }) => ({
        id,
        color,
        label: strings().dot(count, participants),
      }));
      // Calculé aussi volet fermé tant qu'il n'y a rien à compter, pour garder le bouton.
      view.graph = view.graphOpen || active.length === 0 ? layoutGraph(store.graph()) : null;
      if (openId === null) {
        view.open = null;
        return;
      }
      // Une conversation ouverte reste lisible même éteinte.
      const messages = store.messagesOf(openId).map((message) => {
        // Un message masqué par le chat ne revient pas par sa copie.
        const copy = message.visibility !== 'hidden' && hasLine(message.id);
        return { ...message, copy, live: copy && isLive(message.id) };
      });
      const color = store.colorOf(openId) ?? view.open?.color ?? 'gray';
      view.open = { id: openId, color, messages };
    };

    const ui = createChatUi({
      hover: (id) => {
        view.hovered = id;
        applyHover();
      },
      // Recliquer sur la conversation sélectionnée ramène au direct.
      select: (id) => {
        openId = openId === id ? null : id;
        refreshView();
      },
      close: () => {
        openId = null;
        refreshView();
      },
      toggleGraph: () => {
        view.graphOpen = !view.graphOpen;
        refreshView();
        ui.attach();
      },
    });

    const observer = new MutationObserver((mutations) => {
      if (mutations.some((mutation) => [...mutation.addedNodes].some(isWatched))) schedule();
    });
    let observed: Element | null = null;

    // Twitch peut recréer le chat : l'observateur resterait alors sur un élément détaché.
    const watchChat = () => {
      const room = document.querySelector(ROOM_SELECTOR);
      if (room === observed) return;
      observer.disconnect();
      observed = room;
      if (room) observer.observe(room, { childList: true, subtree: true });
    };

    const update = () => {
      scheduled = false;
      watchChat();
      const current = channelFromPath(location.pathname);
      if (current !== channel) {
        channel = current;
        store.clear();
        clearLines();
        openId = null;
        stale = new Set(lastIds);
      }

      const lines = [...document.querySelectorAll<HTMLElement>(LINE_SELECTOR)].map((line) => {
        const message = readMessage(line);
        return { line, message: message && !stale.has(message.id) ? message : null };
      });
      const messages = lines.flatMap(({ message }) => (message ? [message] : []));
      lastIds = messages.map((message) => message.id);
      for (const { line, message } of lines) {
        if (message) rememberLine(message.id, line);
      }
      archiveGoneLines();
      // Deux passes : un message d'origine se colore dès que sa première réponse est là.
      store.addAll(messages, Date.now());
      for (const { line, message } of lines) {
        setStrip(line, message ? store.colorOf(message.id) : null);
      }
      ui.attach();
      refreshView();
      applyHover();
    };

    // setTimeout plutôt que requestAnimationFrame, qui s'arrête dans un onglet en arrière-plan.
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(update, 100);
    };

    installStripStyle();
    onColoredLineClick((line) => {
      const message = readMessage(line);
      const id = message && store.conversationOf(message.id);
      if (!id) return;
      openId = id;
      refreshView();
    });
    // Pour ce que l'observateur ne voit pas : extinction, suppressions, chat recréé ou replié.
    setInterval(schedule, 2000);
    // `isTrusted` écarte l'évènement que l'extension émet elle-même en élargissant la colonne.
    window.addEventListener('resize', (event) => {
      if (!event.isTrusted) return;
      ui.remeasure();
      schedule();
    });
    schedule();
  },
});
