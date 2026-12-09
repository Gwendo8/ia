import { defineConfig, devices } from '@playwright/test';
import { CLIENT, SERVEUR } from './e2e/chemins.js';

// Tests de bout en bout : un robot utilise l'appli comme une vraie personne, dans Chrome,
// avec le vrai front et la vraie API branchée sur la BASE DE TEST (jamais la vraie base).
// Lancer : npm run test:e2e. Pas en même temps que « npm test » du serveur : ils vident la même base.
const API_PORT = 3101;
const FRONT_PORT = 5181;

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.js',
  // Une seule base de test partagée : les parcours passent l'un après l'autre
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${FRONT_PORT}`,
    // Le Chrome installé sur l'ordinateur : rien à télécharger.
    // Sans Chrome : retirer cette ligne et lancer une fois « npx playwright install chromium ».
    channel: 'chrome',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Chaque parcours tourne en ordinateur et en téléphone
  projects: [
    { name: 'pc', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    {
      name: 'telephone',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: [
    {
      // L'API sur la base de test
      command: 'node --env-file=.env.test src/server.js',
      cwd: SERVEUR,
      env: { PORT: String(API_PORT) },
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      // Le front, dont /api vise l'API de test (prévu par vite.config.js)
      command: `npx vite --port ${FRONT_PORT} --strictPort`,
      cwd: CLIENT,
      env: { API_PROXY_TARGET: `http://localhost:${API_PORT}` },
      url: `http://localhost:${FRONT_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
