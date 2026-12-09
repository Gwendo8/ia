import { expect, test } from '@playwright/test';

// Premier parcours, livré avec le squelette : le front s'ouvre et joint l'API de test.
// À remplacer quand la page d'accueil change.
test("la page d'accueil s'ouvre et joint l'API", async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('API connectée')).toBeVisible();
});
