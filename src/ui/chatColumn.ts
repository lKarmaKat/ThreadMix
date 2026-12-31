/** Durée du déploiement du volet. */
export const ANIMATION_MS = 250;
const MIN_GRAPH_WIDTH = 72;
const MAX_GRAPH_WIDTH = 240;
/** En dessous, la vidéo serait trop petite : le graphe remplace la liste des messages. */
const MIN_VIDEO_WIDTH = 640;

const COLUMN = '.channel-root__right-column--expanded';

/** Le volet prend la place que demandent ses colonnes, pas plus. */
export function graphWidthFor(lanes: number): number {
  // 40 pour les heures, puis 16 par colonne.
  const needed = 40 + lanes * 16;
  return Math.min(MAX_GRAPH_WIDTH, Math.max(MIN_GRAPH_WIDTH, needed));
}

/** La position du chat se déduit de l'écran : centre au-delà de la moitié, il est à droite. */
export function sideOf(rect: { x: number; width: number }, windowWidth: number): 'left' | 'right' {
  return rect.x + rect.width / 2 > windowWidth / 2 ? 'right' : 'left';
}

/**
 * Deux mises en page existent. Sur Twitch seul, la colonne est posée par-dessus la zone
 * principale et le lecteur lui réserve sa place : il faut une marge en plus. Avec BetterTTV
 * et le chat à gauche, elle occupe sa propre place : l'élargir suffit.
 *
 * Toutes les dimensions s'animent ensemble, sinon le chat se décale pendant le déploiement.
 */
export function widenCss(
  columnWidth: number,
  extra: number,
  reservesSpace: boolean,
  side: 'left' | 'right',
): string {
  const width = `${columnWidth + extra}px`;
  const timing = `${ANIMATION_MS}ms ease`;
  const column = `
    ${COLUMN} {
      width: ${width} !important;
      transform: translateX(-${width}) translateZ(0) !important;
      transition: width ${timing}, transform ${timing} !important;
    }
    ${COLUMN} .chat-shell { width: 100% !important; }
  `;
  if (reservesSpace) {
    return `${column} .right-column { width: ${width} !important; transition: width ${timing} !important; }`;
  }
  return `${column}
    main { margin-${side}: ${extra}px !important; transition: margin ${timing} !important; }
    /* La flèche de repli est placée à part, à la largeur d'origine. */
    .right-column:has(${COLUMN}) .right-column__toggle-visibility {
      transform: translateX(-${width}) translateZ(0) !important;
      transition: transform ${timing} !important;
    }`;
}

/** Élargit la colonne du chat, la vidéo rétrécissant d'autant. */
export function createColumnWidener() {
  const style = document.createElement('style');
  // Mesures de la mise en page d'origine, prises avant d'élargir.
  let base: { width: number; reservesSpace: boolean; side: 'left' | 'right' } | null = null;
  let extra = 0;
  let closing: ReturnType<typeof setTimeout> | undefined;

  // Le lecteur vidéo de Twitch se redimensionne sur cet évènement.
  const resizePlayer = () => window.dispatchEvent(new Event('resize'));

  const apply = (css: string) => {
    if (!style.isConnected) document.head.append(style);
    if (style.textContent === css) return;
    style.textContent = css;
    resizePlayer();
    setTimeout(resizePlayer, ANIMATION_MS + 20);
  };

  const reset = () => {
    clearTimeout(closing);
    closing = undefined;
    base = null;
    extra = 0;
    apply('');
  };

  return {
    reset,
    /**
     * `width` est la largeur voulue pour le graphe, 0 pour le fermer.
     * Renvoie `false` quand il doit recouvrir la liste au lieu d'élargir la colonne.
     */
    update(width: number): boolean {
      const column = document.querySelector<HTMLElement>(COLUMN);
      if (!column) {
        reset();
        return true;
      }
      if (width === 0) {
        // Replier en douceur, puis rendre la mise en page à Twitch.
        if (base && extra > 0) {
          extra = 0;
          apply(widenCss(base.width, 0, base.reservesSpace, base.side));
          closing = setTimeout(reset, ANIMATION_MS + 20);
        } else if (closing === undefined) {
          reset();
        }
        return true;
      }

      clearTimeout(closing);
      closing = undefined;
      if (!base) {
        const rect = column.getBoundingClientRect();
        const wrapper = column.closest('.right-column')?.getBoundingClientRect();
        base = {
          width: rect.width,
          reservesSpace: (wrapper?.width ?? 0) > 0,
          side: sideOf(rect, window.innerWidth),
        };
      }
      const video = document.querySelector('video')?.getBoundingClientRect().width;
      if (video && video + extra - width < MIN_VIDEO_WIDTH) {
        extra = 0;
        apply('');
        return false;
      }
      extra = width;
      apply(widenCss(base.width, extra, base.reservesSpace, base.side));
      return true;
    },
  };
}
