import { expect, test } from './extension';

test('le compteur ouvre une conversation, puis revient au direct', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('d', 'c');
  await expect(page.getByText('2 conversations')).toBeVisible();

  await page.getByRole('button', { name: /Conversation :/ }).first().click();
  const panel = page.locator('[data-threadmix-ui="conversation"]');
  await expect(panel.locator('article')).toHaveCount(2);

  await page.getByRole('button', { name: 'Retour au direct' }).click();
  await expect(panel.locator('article')).toHaveCount(0);
});

test('un clic sur un message coloré ouvre sa conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  const panel = page.locator('[data-threadmix-ui="conversation"]');

  await expect(page.locator('#b[data-threadmix]')).toBeVisible();
  await page.locator('#b').click();
  await expect(panel).toContainText('texte a');
  await expect(panel).toContainText('En réponse à @auteur_a');
});

test('un message atténué par BetterTTV le reste dans la conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await page.locator('#b[data-threadmix]').click();

  await page.evaluate(() => document.getElementById('a')!.classList.add('bttv-chat-line-deleted'));
  await expect(page.locator('article.dimmed')).toContainText('texte a', { timeout: 6000 });
});

test('une mention tapée à la main rejoint la conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await expect(page.locator('#b[data-threadmix]')).toBeVisible();
  await page.evaluate(() => (window as any).addLine('m', undefined, undefined, '@auteur_a moi perso'));

  await page.locator('#m[data-threadmix]').click();
  await expect(page.locator('article')).toHaveCount(3);
  await expect(page.locator('article').last()).toContainText('Mention de @auteur_a');
});

test('le bouton ouvre le graphe, et une ligne ouvre sa conversation', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('d', 'c');
  const graph = page.locator('[data-threadmix-ui="graph"]');
  await expect(graph.locator('svg')).toHaveCount(0);

  await page.getByRole('button', { name: 'Graphe' }).click();
  await expect(graph.locator('circle')).toHaveCount(4);
  await expect(graph).not.toContainText('texte');

  await graph.locator('g[data-conversation="a"] circle').first().click();
  await expect(page.locator('article')).toHaveCount(2);

  await page.getByRole('button', { name: 'Fermer le graphe' }).click();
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

test.describe('navigateur dans une autre langue', () => {
  test.use({ locale: 'de-DE' });

  test("l'interface est en anglais", async ({ page, add }) => {
    await add('a');
    await add('b', 'a');
    await page.getByRole('button', { name: 'Graph', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Close graph' })).toBeVisible();
    await page.locator('#b').click();
    await expect(page.getByRole('button', { name: '← Back to live chat' })).toBeVisible();
    await expect(page.locator('article').last()).toContainText('En réponse à @auteur_a');
  });
});

test('un sondage épinglé ne cache ni le compteur ni le bandeau du graphe', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await page.getByRole('button', { name: 'Graphe' }).click();
  await page.evaluate(() => (window as any).pin());

  // Décalé à droite du graphe, le calque ne doit pas pour autant déborder du chat.
  const overflow = () =>
    page.evaluate(() => {
      const right = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().right;
      return right('.pinned-overlay') - right('.chat-room__content');
    });
  // Attendre que l'extension ait décalé le calque avant de mesurer.
  await expect.poll(() => page.locator('.pinned-overlay').evaluate((e: HTMLElement) => e.offsetLeft)).toBeGreaterThan(0);
  expect(await overflow()).toBeLessThanOrEqual(0);

  // Un clic Playwright échoue si un autre élément recouvre la cible.
  await page.getByRole('button', { name: /Conversation :/ }).click({ timeout: 8000 });
  await page.getByRole('button', { name: 'Fermer le graphe' }).click({ timeout: 8000 });
});

// Le délai court distingue la réaction de l'observateur du passage périodique (2 s).
test('un sondage épinglé est géré sans attendre', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await expect(page.locator('#b[data-threadmix]')).toBeVisible();

  await page.evaluate(() => (window as any).pin());
  await expect
    .poll(() => page.locator('.pinned-overlay').evaluate((e: HTMLElement) => e.style.marginTop), {
      timeout: 500,
      intervals: [50],
    })
    .not.toBe('');
});

test('un chat recréé est de nouveau observé', async ({ page, add }) => {
  await add('a');
  await expect(page.locator('[data-threadmix-ui="counter"]')).toBeAttached();
  await page.evaluate(() => {
    const room = document.querySelector('.chat-room__content')!;
    room.replaceWith(room.cloneNode(true));
  });
  // Le rebranchement attend le passage périodique ; le compteur revenu le signale.
  await page.waitForTimeout(2500);

  await add('c');
  await add('d', 'c');
  await expect(page.locator('#d[data-threadmix]')).toBeAttached({ timeout: 500 });
});

test('la copie permet de répondre tant que le message est dans le chat', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await page.locator('#b[data-threadmix]').click();
  const panel = page.locator('[data-threadmix-ui="conversation"]');

  await panel.locator('article').first().getByRole('button', { name: 'Répondre' }).click();
  expect(await page.evaluate(() => (window as any).repliedTo)).toBe('a');

  // Sorti du chat : la copie reste, sans son bouton, et la séparation l'explique.
  await page.evaluate(() => document.getElementById('a')!.remove());
  await expect(panel).toContainText('réponse impossible', { timeout: 6000 });
  await expect(panel.locator('article').first()).toContainText('texte a');
  await expect(panel.getByRole('button', { name: 'Répondre' })).toHaveCount(1);
});

test('survoler un point met sa conversation en avant après un court délai', async ({ page, add }) => {
  await add('a');
  await add('b', 'a');
  await add('c');
  await add('d', 'c');
  await expect(page.getByText('2 conversations')).toBeVisible();

  const dots = page.getByRole('button', { name: /Conversation :/ });
  const focused = page.locator('#chat [data-threadmix-focus]');
  await dots.first().hover();
  await expect(focused).toHaveCount(2);
  await expect(page.locator('#a')).toHaveCSS('opacity', /^(1|0\.55)$/);

  const first = await focused.first().getAttribute('id');
  await dots.last().hover();
  await expect(focused).toHaveCount(2);
  await expect(focused.first()).not.toHaveAttribute('id', first!);

  await page.mouse.move(0, 300);
  await expect(focused).toHaveCount(0);
  await expect(page.locator('#a')).toHaveCSS('opacity', '1');
});
