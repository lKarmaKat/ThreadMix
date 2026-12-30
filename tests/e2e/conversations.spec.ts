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

test('le bouton ouvre le graphe, et une ligne ouvre sa conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('d', 'c');
  const graph = page.locator('[data-threadline-ui="graph"]');
  await expect(graph.locator('svg')).toHaveCount(0);

  await page.getByRole('button', { name: 'Graphe' }).click();
  await expect(graph.locator('circle')).toHaveCount(4);
  await expect(graph).not.toContainText('texte');

  await graph.locator('g[data-conversation="a"] circle').first().click();
  await expect(page.locator('article')).toHaveCount(2);

  await page.getByRole('button', { name: 'Close graph' }).click();
  await expect(graph).toBeHidden();
});

test('un second clic sur la même conversation la désélectionne', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('d', 'c');
  await page.getByRole('button', { name: 'Graphe' }).click();
  const line = (id: string) => page.locator(`g[data-conversation="${id}"] circle`).first();

  await line('a').click();
  await expect(page.locator('article')).toContainText(['texte a', 'texte b']);
  // Une autre conversation remplace la sélection au lieu de la fermer.
  await line('c').click();
  await expect(page.locator('article')).toContainText(['texte c', 'texte d']);
  await line('c').click();
  await expect(page.locator('article')).toHaveCount(0);

  const dot = page.getByRole('button', { name: /Conversation :/ }).first();
  await dot.click();
  await expect(page.locator('article')).toHaveCount(2);
  await dot.click();
  await expect(page.locator('article')).toHaveCount(0);
});
