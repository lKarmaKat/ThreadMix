import { chromium, expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const extension = fileURLToPath(new URL('../../.output/chrome-mv3', import.meta.url));

for (const { locale, help, issue, title } of [
  { locale: 'fr-FR', help: 'Aide', issue: 'Signaler un problème', title: 'Comment fonctionne ThreadMix' },
  { locale: 'en-US', help: 'Help', issue: 'Report an issue', title: 'How ThreadMix works' },
]) {
  test(`popup et page d'aide en ${locale}`, async () => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      locale,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
    });
    const page = await context.newPage();
    // Sans service worker, l'identifiant de l'extension se lit sur la page des extensions.
    await page.goto('chrome://extensions');
    const id = await page.locator('extensions-item').first().getAttribute('id');
    await page.goto(`chrome-extension://${id}/popup.html`);

    await expect(page.getByRole('link', { name: issue })).toHaveAttribute(
      'href',
      'https://github.com/lKarmaKat/ThreadMix/issues',
    );
    await expect(page.getByRole('link', { name: 'Ko-fi' })).toHaveAttribute(
      'href',
      'https://ko-fi.com/karmakat__',
    );
    const opened = context.waitForEvent('page');
    await page.getByRole('link', { name: help }).click();
    await expect((await opened).getByRole('heading', { level: 1 })).toHaveText(title);
    await context.close();
  });
}
