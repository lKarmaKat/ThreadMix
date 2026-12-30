import { expect, it } from 'vitest';
import { graphWidthFor, sideOf, widenCss } from '../../src/ui/chatColumn';

it("déduit le côté du chat de sa position à l'écran", () => {
  expect(sideOf({ x: 1260, width: 340 }, 1600)).toBe('right');
  expect(sideOf({ x: 0, width: 340 }, 1600)).toBe('left');
});

it('réserve la place par une marge seulement si la colonne est posée par-dessus', () => {
  expect(widenCss(340, 120, false, 'right')).toContain('main { margin-right: 120px');
  expect(widenCss(340, 120, true, 'left')).toContain('.right-column { width: 460px');
  expect(widenCss(340, 120, true, 'left')).not.toContain('margin');
});

it('donne au graphe la largeur que demandent ses colonnes', () => {
  expect(graphWidthFor(0)).toBe(120);
  expect(graphWidthFor(1)).toBe(120);
  expect(graphWidthFor(8)).toBe(172);
  expect(graphWidthFor(30)).toBe(240);
});
