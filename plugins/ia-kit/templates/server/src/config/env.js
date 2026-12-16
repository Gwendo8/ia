import { z } from 'zod';

// Variables d'environnement vérifiées au démarrage : on s'arrête tout de suite si l'une manque.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url(),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  // Nombre d'intermédiaires (proxys) devant le serveur, pour retrouver l'adresse réelle du visiteur :
  // vide = 1 en production (un seul proxy), aucun sinon. Trop haut, un visiteur pourrait se faire
  // passer pour un autre ; trop bas, tous les visiteurs partagent les mêmes compteurs anti-abus.
  // (une valeur vide, comme dans .env.example, compte comme absente)
  TRUST_PROXY: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .string()
      .regex(/^\d+$/, 'TRUST_PROXY doit être un nombre (intermédiaires devant le serveur)')
      .transform(Number)
      .optional(),
  ),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  throw new Error(
    `Variables d'environnement invalides (voir .env.example) :\n${z.prettifyError(result.error)}`,
  );
}

export const env = result.data;
