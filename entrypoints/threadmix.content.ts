import { ConversationStore } from '../src/core/conversations';
import { layoutGraph } from '../src/core/graphLayout';
import { channelFromPath } from '../src/twitch/channel';
import { LINE_SELECTOR, readMessage } from '../src/twitch/reactSource';
import { createChatUi } from '../src/ui/chatUi';
import { onColoredLineClick } from '../src/ui/lineClick';
import { strings } from '../src/ui/strings';
import { installStripStyle, setStrip } from '../src/ui/strips';
import { view } from '../src/ui/view.svelte';

const MAX_DOTS = 8;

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

    const refreshView = () => {
      const active = store.active(Date.now());
      view.total = active.length;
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
      const messages = store.messagesOf(openId).map((message) => ({ ...message }));
      const color = store.colorOf(openId) ?? view.open?.color ?? 'gray';
      view.open = { id: openId, color, messages };
    };

    const ui = createChatUi({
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

    const update = () => {
      scheduled = false;
      const current = channelFromPath(location.pathname);
      if (current !== channel) {
        channel = current;
        store.clear();
        openId = null;
        stale = new Set(lastIds);
      }

      const lines = [...document.querySelectorAll<HTMLElement>(LINE_SELECTOR)].map((line) => {
        const message = readMessage(line);
        return { line, message: message && !stale.has(message.id) ? message : null };
      });
      const messages = lines.flatMap(({ message }) => (message ? [message] : []));
      lastIds = messages.map((message) => message.id);
      // Deux passes : un message d'origine se colore dès que sa première réponse est là.
      store.addAll(messages, Date.now());
      for (const { line, message } of lines) {
        setStrip(line, message ? store.colorOf(message.id) : null);
      }
      ui.attach();
      refreshView();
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
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    // Pour l'extinction, et les suppressions qui ne changent qu'une classe.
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
