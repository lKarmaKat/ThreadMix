import { ConversationStore } from '../src/core/conversations';
import { channelFromPath } from '../src/twitch/channel';
import { LINE_SELECTOR, readMessage } from '../src/twitch/reactSource';
import { installStripStyle, setStrip } from '../src/ui/strips';

export default defineContentScript({
  matches: ['*://www.twitch.tv/*'],
  // Les données React des lignes ne sont visibles que dans le contexte de la page.
  world: 'MAIN',
  main() {
    const store = new ConversationStore();
    let channel = channelFromPath(location.pathname);
    let scheduled = false;
    let lastIds: string[] = [];
    // Messages de la chaîne précédente, parfois encore affichés juste après le changement.
    let stale = new Set<string>();

    const update = () => {
      scheduled = false;
      const current = channelFromPath(location.pathname);
      if (current !== channel) {
        channel = current;
        store.clear();
        stale = new Set(lastIds);
      }

      const lines = [...document.querySelectorAll<HTMLElement>(LINE_SELECTOR)].map(
        (line) => {
          const message = readMessage(line);
          return { line, message: message && !stale.has(message.id) ? message : null };
        },
      );
      const messages = lines.flatMap(({ message }) => (message ? [message] : []));
      lastIds = messages.map((message) => message.id);
      // Deux passes : un message d'origine se colore dès que sa première réponse est là.
      store.addAll(messages, Date.now());
      for (const { line, message } of lines) {
        setStrip(line, message ? store.colorOf(message.id) : null);
      }
    };

    // setTimeout plutôt que requestAnimationFrame, qui s'arrête dans un onglet en arrière-plan.
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(update, 100);
    };

    installStripStyle();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    schedule();
  },
});
