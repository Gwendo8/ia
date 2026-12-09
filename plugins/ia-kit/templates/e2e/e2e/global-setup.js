import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Avant toute la série : base de test remise à zéro (voir preparer-base.mjs).
// Lancé à part, avec node seul : Playwright transforme les fichiers qu'il charge, et casse leurs imports entre modules.
export default function globalSetup() {
  execFileSync(process.execPath, ['e2e/preparer-base.mjs'], { cwd: racine, stdio: 'inherit' });
}
