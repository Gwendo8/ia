// Prépare la base de TEST avant les tests de bout en bout : migrations à jour, puis toutes les tables vidées.
// Chaque parcours crée ensuite ses propres données (par l'écran ou par l'API).
// Lancé par global-setup.js ; lit lui-même les variables de .env.test du serveur.
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVEUR } from './chemins.js';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serveur = path.resolve(racine, SERVEUR);
process.loadEnvFile(path.join(serveur, '.env.test'));

// Garde-fou : on ne vide jamais une base dont le nom ne finit pas par _test
if (!/_test(\?|$)/.test(process.env.DATABASE_URL ?? '')) {
  console.error('✖ DATABASE_URL ne vise pas une base _test : arrêt, rien n’est touché.');
  process.exit(1);
}

execSync('node scripts/db-migrate-test.js', { cwd: serveur, stdio: 'inherit' });

const { sequelize } = await import(path.join(serveur, 'src/models/index.js'));
const [tables] = await sequelize.query(
  `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'SequelizeMeta'`,
);
if (tables.length) {
  const liste = tables.map(({ tablename }) => `"${tablename}"`).join(', ');
  await sequelize.query(`TRUNCATE ${liste} RESTART IDENTITY CASCADE`);
}

// Données de départ communes à plusieurs parcours (comptes, réglages…) : à créer ici, par les modèles du serveur.

await sequelize.close();
