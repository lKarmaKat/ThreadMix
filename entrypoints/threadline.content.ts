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

    const update = () => {
      scheduled = false;
      const current = channelFromPath(location.pathname);
      if (current !== channel) {
        channel = current;
        store.clear();
      }

      const lines = [...document.querySelectorAll<HTMLElement>(LINE_SELECTOR)].map(
        (line) => ({ line, message: readMessage(line) }),
      );
      // Deux passes : un message d'origine se colore dès que sa première réponse est là.
      const now = Date.now();
      for (const { message } of lines) if (message) store.add(message, now);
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
