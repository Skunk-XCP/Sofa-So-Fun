import { expect, test } from '@playwright/test';

test('une TV et deux téléphones partagent le classement', async ({ browser, page }) => {
  const second = await browser.newContext();
  const third = await browser.newContext();
  try {
    await page.goto('/tv');
    await page.getByRole('button', { name: 'Créer un salon' }).click();
    const code = await page.locator('strong').filter({ hasText: /^[0-9A-F]{6}$/ }).innerText();
    const phones = await Promise.all([second.newPage(), third.newPage()]);
    await Promise.all(phones.map(async (phone, index) => {
      await phone.goto('/jouer');
      await phone.getByLabel('Pseudo').fill('Joueur ' + (index + 1));
      await phone.getByLabel('Code du salon').fill(code);
      await phone.getByRole('button', { name: 'Rejoindre' }).click();
    }));
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await page.getByRole('button', { name: 'Lancer la manche' }).click();
    await phones[0].getByRole('button', { name: 'Marquer un point' }).click();
    for (const screen of [page, ...phones]) {
      await expect(screen.getByRole('listitem').filter({ hasText: 'Joueur 1' }).locator('strong')).toHaveText('1');
    }
    await expect(page.getByRole('heading', { name: 'Manche terminée' })).toBeVisible({ timeout: 20_000 });
  } finally {
    await Promise.all([second.close(), third.close()]);
  }
});
