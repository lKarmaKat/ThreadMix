import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../../.output/chrome-mv3', import.meta.url));
const fixture = readFileSync(new URL('./fixtures/chat.html', import.meta.url), 'utf8');

let context: BrowserContext;
let page: Page;

test.beforeEach(async () => {
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  await context.route('https://www.twitch.tv/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: fixture }),
  );
  page = await context.newPage();
  await page.goto('https://www.twitch.tv/test');
});

test.afterEach(() => context.close());

const add = (id: string, parentId?: string, rootId = parentId) =>
  page.evaluate(([i, p, r]) => (window as any).addLine(i, p, r), [id, parentId, rootId]);

const color = (id: string) =>
  page.locator(`#${id}`).evaluate((el) => {
    const style = getComputedStyle(el, '::before');
    return style.content === 'none' ? null : style.backgroundColor;
  });

test('une conversation se colore à la première réponse', async () => {
  await add('a');
  await add('seul');
  // Une conversation témoin prouve qu'un balayage a eu lieu.
  await add('t2', 't1');
  await expect.poll(() => color('t2')).not.toBeNull();
  expect(await color('a')).toBeNull();

  await add('b', 'a');
  await expect.poll(() => color('a')).not.toBeNull();
  expect(await color('b')).toBe(await color('a'));
  expect(await color('seul')).toBeNull();
});

test('deux conversations ont des couleurs différentes', async () => {
  await add('b', 'a');
  await add('d', 'c');
  await expect.poll(() => color('d')).not.toBeNull();
  expect(await color('d')).not.toBe(await color('b'));
});

test('les traits reviennent quand les lignes sont recréées', async () => {
  await add('b', 'a');
  await expect.poll(() => color('b')).not.toBeNull();
  const before = await color('b');

  await page.evaluate(() => document.getElementById('chat')!.replaceChildren());
  await add('b', 'a');
  await expect.poll(() => color('b')).toBe(before);
});

test("le changement de chaîne oublie les conversations de l'ancienne", async () => {
  await add('b', 'a');
  await expect.poll(() => color('b')).not.toBeNull();

  // L'adresse change alors que l'ancien chat est encore affiché.
  await page.evaluate(() => history.pushState({}, '', '/autre'));
  await add('d', 'c');
  await expect.poll(() => color('d')).not.toBeNull();
  expect(await color('b')).toBeNull();
});
