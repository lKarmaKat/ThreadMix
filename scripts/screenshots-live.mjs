// Captures 1280×800 du chat pour le Chrome Web Store, sur de vraies chaînes, sans compte.
// `node scripts/screenshots-live.mjs fr=chaine en=chaine [--minutes=5]`
// Attention : les images montrent de vrais pseudos et l'image du streameur.
import { chromium } from '@playwright/test';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../.output/chrome-mv3', import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const minutes = Number(args.minutes ?? 5);
const locales = { fr: 'fr-FR', en: 'en-US' };

await Promise.all(
  Object.entries(locales)
    .filter(([language]) => args[language])
    .map(async ([language, locale]) => {
      const folder = fileURLToPath(new URL(`../store/screenshots/twitch/${language}/`, import.meta.url));
      rmSync(folder, { recursive: true, force: true });
      mkdirSync(folder, { recursive: true });
      const context = await chromium.launchPersistentContext('', {
        channel: 'chromium',
        locale,
        colorScheme: 'dark',
        viewport: { width: 1600, height: 850 },
        // Double densité : le cadre de 640×400 donne une image nette de 1280×800.
        deviceScaleFactor: 2,
        args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
      });
      const page = await context.newPage();
      await page.goto(`https://www.twitch.tv/${args[language]}`);
      // Refuser les cookies non essentiels.
      await page.getByRole('button', { name: /^(Rejeter|Reject)$/ }).click({ timeout: 20000 }).catch(() => {});
      // Masquer les invitations à s'inscrire, propres aux visiteurs sans compte.
      await page.addStyleTag({ content: '[data-a-target="signup-banner"], [class*="signup-banner"], [class*="SignupBanner"] { display: none !important; }' });
      await page.waitForTimeout(minutes * 60_000);

      // Cadre : la colonne du chat entière, réduite de moitié sur un fond de 640×400.
      // La double densité rend ses 800 px de haut pixel pour pixel dans une image de 1280×800.
      const frame = await context.newPage();
      await frame.setViewportSize({ width: 640, height: 400 });
      const shoot = async (name) => {
        for (const close of await page.locator('.chat-shell button[aria-label="Fermer"], .chat-shell button[aria-label="Close"]').all()) {
          await close.click({ timeout: 1000 }).catch(() => {});
        }
        await page.waitForTimeout(1500);
        const column = await page.locator('.channel-root__right-column').boundingBox();
        const image = await page.screenshot({ clip: column });
        await frame.setContent(
          `<body style="margin:0;height:400px;display:flex;justify-content:center;background:#0e0e10">` +
            `<img src="data:image/png;base64,${image.toString('base64')}" style="height:400px">`,
        );
        await frame.screenshot({ path: `${folder}${name}` });
        await page.bringToFront();
      };
      const counter = page.locator('[data-threadmix-ui="counter"]');
      const dots = counter.locator('.dot');
      // Les fenêtres de Twitch peuvent recouvrir les boutons : déclencher les clics directement.
      const toggleGraph = () => counter.locator('.toggle').dispatchEvent('click');
      console.log(language, args[language], await dots.count(), 'points');
      // Attendre que le cadre montre plusieurs messages colorés.
      const colored = () =>
        page.waitForFunction(() => {
          const top = document.querySelector('.channel-root__right-column').getBoundingClientRect().top;
          return [...document.querySelectorAll('[data-threadmix]')].filter((line) => {
            const box = line.getBoundingClientRect();
            return box.top > top + 180 && box.bottom < top + 700;
          }).length >= 4;
        }, null, { timeout: 90_000, polling: 250 })
          .catch(() => console.log(language, 'peu de messages colorés à l’écran'));
      await colored();
      await shoot('pure_chat.png');
      await toggleGraph();
      await colored();
      await shoot('chat_graph.png');
      await dots.first().dispatchEvent('click');
      await shoot('graph_sum.png');
      await toggleGraph();
      await shoot('sum.png');
      await context.close();
    }),
);
