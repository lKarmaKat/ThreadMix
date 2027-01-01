const ATTRIBUTE = 'data-threadmix';
const PROPERTY = '--threadmix-color';
const FOCUS = 'data-threadmix-focus';
const HOVERING = 'data-threadmix-hovering';
/** Les lignes du chat, sans les copies affichées par l'extension. */
const LINE = `[${HOVERING}] :is(.chat-line__message, .chat-line__message--deleted-notice):not([data-threadmix-ui] *)`;

export function installStripStyle(): void {
  const style = document.createElement('style');
  style.textContent = `
    [${ATTRIBUTE}] { position: relative; cursor: pointer; }
    [${ATTRIBUTE}]::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 4px;
      background: var(${PROPERTY});
      pointer-events: none;
    }
    ${LINE} { transition: opacity 0.15s, background-color 0.15s; }
    ${LINE}:not([${FOCUS}]) { opacity: 0.55; }
    ${LINE}:not([${FOCUS}])::before { background: #5a5a63; }
    ${LINE}[${FOCUS}] { background-color: color-mix(in srgb, var(${PROPERTY}) 20%, transparent); }
    ${LINE}[${FOCUS}]::before { width: 6px; }
  `;
  document.head.append(style);
}

export function setStrip(line: HTMLElement, color: string | null): void {
  if (color) {
    line.setAttribute(ATTRIBUTE, '');
    line.style.setProperty(PROPERTY, color);
  } else if (line.hasAttribute(ATTRIBUTE)) {
    line.removeAttribute(ATTRIBUTE);
    line.style.removeProperty(PROPERTY);
  }
}

/** Survol d'un point du compteur : les autres lignes du chat passent en retrait. */
export function setHovering(room: Element, hovering: boolean): void {
  room.toggleAttribute(HOVERING, hovering);
}

export function setFocus(line: HTMLElement, focused: boolean): void {
  line.toggleAttribute(FOCUS, focused);
}
