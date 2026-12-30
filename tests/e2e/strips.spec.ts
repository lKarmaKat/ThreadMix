import type { Page } from '@playwright/test';
import { expect, test } from './extension';

const color = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => {
    const style = getComputedStyle(el, '::before');
    return style.content === 'none' ? null : style.backgroundColor;
  });

test('une conversation se colore à la première réponse', async ({ page, add }) => {
  await add('a');
  await add('seul');
  // Une conversation témoin prouve qu'un balayage a eu lieu.
  await add('t2', 't1');
  await expect.poll(() => color(page, 't2')).not.toBeNull();
  expect(await color(page, 'a')).toBeNull();

  await add('b', 'a');
  await expect.poll(() => color(page, 'a')).not.toBeNull();
  expect(await color(page, 'b')).toBe(await color(page, 'a'));
  expect(await color(page, 'seul')).toBeNull();
});

test('deux conversations ont des couleurs différentes', async ({ page, add }) => {
  await add('b', 'a');
  await add('d', 'c');
  await expect.poll(() => color(page, 'd')).not.toBeNull();
  expect(await color(page, 'd')).not.toBe(await color(page, 'b'));
});

test('les traits reviennent quand les lignes sont recréées', async ({ page, add }) => {
  await add('b', 'a');
  await expect.poll(() => color(page, 'b')).not.toBeNull();
  const before = await color(page, 'b');

  await page.evaluate(() => document.getElementById('chat')!.replaceChildren());
  await add('b', 'a');
  await expect.poll(() => color(page, 'b')).toBe(before);
});

test("le changement de chaîne oublie les conversations de l'ancienne", async ({ page, add }) => {
  await add('b', 'a');
  await expect.poll(() => color(page, 'b')).not.toBeNull();

  // L'adresse change alors que l'ancien chat est encore affiché.
  await page.evaluate(() => history.pushState({}, '', '/autre'));
  await add('d', 'c');
  await expect.poll(() => color(page, 'd')).not.toBeNull();
  expect(await color(page, 'b')).toBeNull();
});
