/**
 * La vue d'une conversation empile des copies des lignes du chat : mêmes badges et emotes qu'à
 * l'écran. Une copie n'a pas les gestionnaires de React : ses clics sont transmis à l'originale.
 */
const LIMIT = 1000;
/** Éléments d'une ligne qui réagissent au clic. Les liens fonctionnent sans aide. */
const CLICKABLE =
  'p, img, button, [role="button"], .chat-line__username-container, .chat-author__display-name, .mention-fragment';

/** La ligne du chat tant qu'elle y est, une copie ensuite, pour ne pas retenir celle de React. */
const lines = new Map<string, HTMLElement>();
const archived = new WeakSet<HTMLElement>();
/** Dernier état recopié dans chaque emplacement : recopier sans raison ferait sauter le survol. */
const shown = new WeakMap<HTMLElement, string>();

export function rememberLine(id: string, line: HTMLElement): void {
  lines.set(id, line);
  if (lines.size > LIMIT) lines.delete(lines.keys().next().value!);
}

export function archiveGoneLines(): void {
  for (const [id, line] of lines) {
    if (line.isConnected || archived.has(line)) continue;
    const copy = line.cloneNode(true) as HTMLElement;
    archived.add(copy);
    lines.set(id, copy);
  }
}

export function clearLines(): void {
  lines.clear();
}

export const hasLine = (id: string): boolean => lines.has(id);
/** Encore dans le chat : on peut y répondre. */
export const isLive = (id: string): boolean => lines.get(id)?.isConnected === true;

export function showCopy(id: string, target: HTMLElement): void {
  const source = lines.get(id);
  if (!source || shown.get(target) === source.outerHTML) return;
  shown.set(target, source.outerHTML);
  const copy = source.cloneNode(true) as HTMLElement;
  // Ni identifiant en double, ni trait : la vue a le sien.
  copy.removeAttribute('id');
  copy.removeAttribute('data-threadmix');
  copy.removeAttribute('data-threadmix-focus');
  target.replaceChildren(copy);
}

/** Rejoue le clic sur l'élément de même position dans la ligne d'origine. */
export function forwardClick(id: string, container: HTMLElement, event: MouseEvent): void {
  const source = lines.get(id);
  const target = event.target as Element;
  if (!source?.isConnected || !target.closest(CLICKABLE) || target.closest('a[href]')) return;

  const path: number[] = [];
  for (let node = target; node !== container.firstElementChild; node = node.parentElement!) {
    if (!node.parentElement) return;
    path.unshift([...node.parentElement.children].indexOf(node));
  }
  let twin: Element | undefined = source;
  for (const index of path) twin = twin?.children[index];
  if (!twin || twin.tagName !== target.tagName) return;

  // Sans cela, la fiche ouverte par Twitch se refermerait aussitôt, sur un « clic à côté ».
  event.preventDefault();
  event.stopPropagation();
  twin.dispatchEvent(new MouseEvent('click', event));
}
