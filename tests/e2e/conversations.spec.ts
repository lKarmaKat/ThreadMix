import { expect, test } from './extension';

test('le compteur ouvre une conversation, puis revient au direct', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('d', 'c');
  await expect(page.getByText('2 conversations')).toBeVisible();

  await page.getByRole('button', { name: /Conversation :/ }).first().click();
  const panel = page.locator('[data-threadline-ui="conversation"]');
  await expect(panel.locator('article')).toHaveCount(2);

  await page.getByRole('button', { name: 'Retour au direct' }).click();
  await expect(panel.locator('article')).toHaveCount(0);
});

test('un clic sur un message coloré ouvre sa conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  const panel = page.locator('[data-threadline-ui="conversation"]');

  await expect(page.locator('#b[data-threadline]')).toBeVisible();
  await page.locator('#b').click();
  await expect(panel).toContainText('texte a');
  await expect(panel).toContainText('En réponse à @auteur_a');
});

test('un message atténué par BetterTTV le reste dans la conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await page.locator('#b[data-threadline]').click();

  await page.evaluate(() => document.getElementById('a')!.classList.add('bttv-chat-line-deleted'));
  await expect(page.locator('article.dimmed')).toContainText('texte a', { timeout: 6000 });
});

test('une mention tapée à la main rejoint la conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await expect(page.locator('#b[data-threadline]')).toBeVisible();
  await page.evaluate(() => (window as any).addLine('m', undefined, undefined, '@auteur_a moi perso'));

  await page.locator('#m[data-threadline]').click();
  await expect(page.locator('article')).toHaveCount(3);
  await expect(page.locator('article').last()).toContainText('Mention de @auteur_a');
});
