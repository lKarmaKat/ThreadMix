import { chromium, test as base, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../../.output/chrome-mv3', import.meta.url));
const fixture = readFileSync(new URL('./fixtures/chat.html', import.meta.url), 'utf8');

type Add = (id: string, parentId?: string, rootId?: string) => Promise<void>;

/** Une fausse page Twitch avec l'extension chargée. */
export const test = base.extend<{ page: Page; add: Add }>({
  locale: 'fr-FR',
  page: async ({ locale }, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      locale,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
    });
    await context.route('https://www.twitch.tv/**', (route) =>
      route.fulfill({ contentType: 'text/html; charset=utf-8', body: fixture }),
    );
    const page = await context.newPage();
    await page.goto('https://www.twitch.tv/test');
    await use(page);
    await context.close();
  },
  add: async ({ page }, use) => {
    await use(async (id, parentId, rootId = parentId) => {
      await page.evaluate(([i, p, r]) => (window as any).addLine(i, p, r), [id, parentId, rootId]);
    });
  },
});

export { expect } from '@playwright/test';
