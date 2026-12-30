const ATTRIBUTE = 'data-threadline';
const PROPERTY = '--threadline-color';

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
