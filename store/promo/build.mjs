// `node store/promo/build.mjs` régénère les images promotionnelles du Chrome Web Store.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const icon = readFileSync(new URL('../icons/icon.svg', import.meta.url), 'utf8');

// Conversations entrelacées : colonne, couleur, lignes des messages, bifurcation éventuelle.
const threads = [
  [0, '#a970ff', [0, 1, 4, 7]], [1, '#a970ff', [2, 3, 6], [1, 0]], [2, '#00c8af', [1, 2, 3]],
  [3, '#ff8a3d', [2, 5]], [4, '#00c8af', [4, 6, 9, 11], [2, 2]], [5, '#ff5c93', [3, 5, 7, 8, 10]],
  [2, '#3aa0ff', [5, 7, 8, 10]], [0, '#e6c229', [8, 11]], [3, '#3aa0ff', [9, 11], [8, 2]],
];
const graph = (width, height, gap, row) => {
  const x = (lane) => 20 + lane * gap;
  const y = (r) => 20 + r * row;
  return `<svg width="${width}" height="${height}">${threads.map(([lane, color, rows, from]) => {
    const start = from
      ? `M${x(from[1])} ${y(from[0])}C${x(from[1])} ${y(from[0]) + row} ${x(lane)} ${y(from[0])} ${x(lane)} ${y(from[0]) + row}`
      : `M${x(lane)} ${y(rows[0])}`;
    return `<path d="${start}V${y(rows.at(-1))}" fill="none" stroke="${color}" stroke-width="4"/>` +
      rows.map((r) => `<circle cx="${x(lane)}" cy="${y(r)}" r="8" fill="${color}"/>`).join('');
  }).join('')}</svg>`;
};

const style = `body { margin: 0; overflow: hidden; display: flex; align-items: center; color: #efeff1;
  font-family: 'Segoe UI', system-ui, sans-serif; background: linear-gradient(135deg, #18181b, #2a1f45); }
  h1 { margin: 0; line-height: 1.1; } p { margin: 0; color: #c9c9d1; }`;

const images = {
  'small-440x280.png': [440, 280, `<div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">
    <div style="width:96px;height:96px">${icon}</div><h1 style="font-size:46px">ThreadMix</h1>
    <p style="font-size:21px">Who replies to whom, at a glance</p></div>`],
  'marquee-1400x560.png': [1400, 560, `<div style="flex:1;padding-left:100px;display:flex;flex-direction:column;gap:28px">
    <div style="display:flex;align-items:center;gap:28px"><div style="width:130px;height:130px">${icon}</div>
    <h1 style="font-size:96px">ThreadMix</h1></div>
    <p style="font-size:38px;line-height:1.4">Follow who replies to whom<br>in Twitch chat.</p></div>
    <div style="padding-right:80px">${graph(440, 500, 80, 41)}</div>`],
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [width, height, body]] of Object.entries(images)) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<style>${style} body{width:${width}px;height:${height}px} svg{display:block} div>svg:only-child{max-width:100%;max-height:100%}</style>${body}`);
  await page.screenshot({ path: fileURLToPath(new URL(`./${name}`, import.meta.url)) });
}
await browser.close();
