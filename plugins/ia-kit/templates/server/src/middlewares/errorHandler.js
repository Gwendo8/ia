import { env } from '../config/env.js';

// Dernier middleware : transforme toute erreur en réponse JSON.
// Un 5xx veut dire « plantage imprévu » : en production, son message est caché (il peut révéler des détails
// internes). Une panne prévue d'un service extérieur part en 424 (voir agents/back.md d'ia-kit) : sa phrase
// passe, alors qu'un 502 serait remplacé par la page d'erreur de Cloudflare et la phrase perdue.
// eslint-disable-next-line no-unused-vars -- Express reconnaît ce middleware grâce à ses 4 paramètres
export function errorHandler(err, req, res, next) {
  const status = err.status ?? 500;

  if (status >= 500) console.error(err);

  res.status(status).json({
    error: {
      message: status >= 500 && env.NODE_ENV === 'production' ? 'Erreur serveur' : err.message,
      ...(err.details && { details: err.details }),
      ...(err.reason && { reason: err.reason }),
    },
  });
}
