# À faire

Idées et chantiers à reprendre plus tard, pour ia-kit et tous les projets.

## Se plonger dans la sécurité des applis

Noté le 2026-12-16, à la demande de l'utilisatrice, après la correction des en-têtes de sécurité de Mijote (audit I-1) et de Platine.

Ce qui est déjà fait :

- **En-têtes de sécurité** du site (CSP, `X-Frame-Options`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) : dans le `client/Caddyfile` de Mijote et de Platine (2026-12-16). Ce sont des consignes que le site envoie au navigateur avec chaque page, par exemple « ne m'ouvre jamais dans le cadre d'un autre site » (pour qu'un site piégé ne puisse pas faire cliquer à notre insu dans l'appli).
- **Côté API** : helmet pose déjà ces en-têtes (modèle `templates/server`).

Pistes à creuser :

- Modèle de déploiement dans `templates/deploiement/` (2026-12-16 : `compose.yaml`, `Dockerfile`, `Caddyfile` avec les en-têtes de sécurité, workflows dev et prod). Reste à décider qui le copie dans un projet (squelettes ou commande à part).
- Faire vérifier les en-têtes par l'agent `auditeur` à chaque audit (il a trouvé le manque dans Mijote, mais ce n'est pas encore une étape écrite).
- Le reste à voir ensemble : sauvegardes, mises à jour des dépendances (`npm audit`), limites de requêtes, comptes et mots de passe, réglages de Cloudflare.
