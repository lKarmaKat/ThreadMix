/** Éléments du message qui ont déjà leur propre action dans Twitch ou ses extensions. */
const INTERACTIVE =
  // `p` : l'en-tête « En réponse à » de Twitch, qui ouvre son propre fil.
  'p, svg, a, button, input, img, [role="button"], .chat-line__username-container, .chat-author__display-name, .mention-fragment';

export function onColoredLineClick(open: (line: HTMLElement) => void): void {
  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    const line = target.closest<HTMLElement>('[data-threadline]');
    if (!line || target.closest(INTERACTIVE) || window.getSelection()?.toString()) return;
    open(line);
  });
}
