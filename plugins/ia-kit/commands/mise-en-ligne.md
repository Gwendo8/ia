---
description: Prépare la mise en ligne d'un projet sur le serveur maison (Docker, Caddy, workflows GitHub dev et prod) et écrit son pas-à-pas DEPLOIEMENT.md
argument-hint: [adresse-prod]
---

Prépare la **mise en ligne** du projet courant sur le serveur maison, à partir des modèles du plugin. Arguments : $ARGUMENTS
Tout se fait en français, en expliquant simplement chaque étape (l'utilisateur apprend en même temps).

Modèles : `${CLAUDE_PLUGIN_ROOT}/templates/deploiement/`. Copie-les plutôt que de les réécrire : c'est ce qui garantit les mêmes réglages de sécurité d'un projet à l'autre.

**Cette commande ne déploie rien et ne touche pas au serveur.** Elle prépare les fichiers du dépôt et le pas-à-pas. Ce sont ensuite les workflows GitHub qui déploient : la dev à chaque push sur `main`, la prod par le bouton « Prod — déployer ».

## 1. Lire avant de commencer

- Les notes du serveur, si la mémoire ou le projet en indiquent (chez l'utilisatrice : `~/Documents/serveur-maison/NOTES-SERVEUR.md`) : comment sont organisées les VM, et quels projets y tournent déjà.
- Le projet : il doit avoir `client/` et `server/` dans le même dépôt (organisation `mono`), un `.nvmrc` à la racine et la route `/api/health`. Sinon, **arrête-toi** et explique ce qui manque : les modèles supposent cette organisation.
- Les fichiers déjà présents : si `compose.yaml`, un `Dockerfile`, le `Caddyfile` ou `.github/workflows/` existent, **arrête-toi** et montre-les. Le projet est peut-être déjà en ligne : on décide ensemble de ce qu'on fait, rien n'est écrasé.

## 2. Rassembler les infos

Propose une valeur pour chacune, puis attends le « oui » de l'utilisateur :

- **Nom du projet** (kebab-case, minuscules) : nom des dossiers sur la VM, de la base et du compte PostgreSQL. Par défaut, le `name` du `package.json` de la racine.
- **Adresse de la prod** (argument, ou `<nom>.<domaine>` d'après les projets déjà en ligne) et **adresse de la dev** (`dev-<nom>.<domaine>`).
- **Dépôt GitHub** (`compte/depot`), lu dans `git remote get-url origin`. S'il n'y en a pas, dis qu'il faudra le créer avant les étapes sur le serveur. S'il est **privé**, préviens que le script `installer-runner.sh` clone en `https` : il faudra une clé de déploiement en lecture seule (voir les notes du serveur).
- **Fichiers envoyés par les utilisateurs** (photos, documents…) : cherche `multer`, `uploads` ou un dossier d'écriture dans `server/src`. S'il y en a, ils doivent vivre sur le disque de la VM, sinon ils disparaissent à chaque déploiement.
- **Ce que le site doit pouvoir faire** et que le `Caddyfile` interdit par défaut. Cherche dans `client/src` : `getUserMedia` ou un scan (caméra), `geolocation`, des images ou polices venues d'autres sites, `URL.createObjectURL` (aperçu d'un fichier choisi), un script écrit dans `index.html`. Pour chaque cas trouvé, propose l'ouverture la plus petite possible.

## 3. Copier les modèles

À la racine du projet, sans écraser aucun fichier existant :

```bash
cp -Rn "${CLAUDE_PLUGIN_ROOT}/templates/deploiement/." .
grep -rl '__NOM_PROJET__\|__ADRESSE__\|__ADRESSE_DEV__\|__DEPOT__' compose.yaml installer-runner.sh DEPLOIEMENT.md client/Dockerfile client/Caddyfile server/Dockerfile .github/workflows \
  | xargs perl -pi -e 's/__ADRESSE_DEV__/<adresse-dev>/g; s/__ADRESSE__/<adresse-prod>/g; s#__DEPOT__#<compte/depot>#g; s/__NOM_PROJET__/<nom>/g'
```

L'ordre compte : `__ADRESSE_DEV__` est remplacé avant `__ADRESSE__`, `__NOM_PROJET__` en dernier. Vérifie ensuite qu'il ne reste aucun `__…__` : `grep -rn '__[A-Z_]*__' compose.yaml installer-runner.sh DEPLOIEMENT.md client server/Dockerfile .github`.

Puis adapte selon l'étape 2 :
- **Fichiers envoyés** : décommente le volume dans `compose.yaml`, la ligne `mkdir … uploads` dans `server/Dockerfile` et la ligne `install -d … uploads` dans `installer-runner.sh` ; vérifie que le dossier du code correspond (`/app/uploads`).
- **Caddyfile** : pour chaque ouverture validée, modifie la ligne concernée et écris juste au-dessus pourquoi, en une phrase.
- **Réglages obligatoires en production** (lus dans `server/src/config/env.js`, par exemple les clés d'e-mail) : ajoute leurs noms au bloc `.env` de l'étape 4 de `DEPLOIEMENT.md`, sans valeur.
- **Dev et prod** : dans l'étape 4, `CORS_ORIGIN` vise l'adresse de la dev ; ajoute de la même façon les autres réglages qui contiennent l'adresse du site (`APP_URL`…).

## 4. Vérifier les réglages du code

Un projet créé avant ces modèles peut manquer de deux réglages. Vérifie, et s'il en manque un, montre la différence avec le modèle et propose de l'ajouter :

- `server/src/app.js` règle `trust proxy` d'après `TRUST_PROXY` (modèle : `templates/server/src/app.js` et `src/config/env.js`) : sans lui, derrière Cloudflare et Traefik, tous les visiteurs partagent les mêmes compteurs anti-abus.
- `client/vite.config.js` lit `APP_COMMIT` (modèle : `templates/client/vite.config.js`) : sans lui, l'appli en ligne affiche « dev » au lieu du numéro de version.

## 5. Vérifier que tout marche

- `npm run lint` et `npm test` passent, dans `server/` et dans `client/` ; `npx prettier --check .` depuis la racine.
- Si Docker est installé sur ce poste : `APP_ENV_FILE=/dev/null docker compose config -q` (le fichier est valide ; le `.env` des réglages et les réseaux `web` et `bases` n'existent que sur la VM, d'où `/dev/null`), puis `docker build server` et `docker build client` (les deux images se construisent).
- Sinon, dis-le : la première construction aura lieu sur la VM dev, au premier déploiement.

Si une vérification échoue, montre l'erreur et corrige avant de continuer. Ne dis jamais que c'est bon sans l'avoir constaté.

## 6. Commiter et récapituler

- Relance `git status` et `git diff --cached --stat` ; ne garde que les fichiers de cette commande. Commite (message : « Mise en ligne : Docker, Caddy et workflows dev et prod »). **Pas de push** : donne la commande à l'utilisateur.
- **Attention au premier push** : le workflow dev se lance tout de suite. Tant que le runner de la VM dev n'est pas installé (étape 5 de `DEPLOIEMENT.md`), les tests passent sur GitHub mais le déploiement reste en attente : c'est normal, il partira tout seul dès que le runner sera en ligne.
- Résume ce qui a été créé, les ouvertures faites dans le `Caddyfile` et pourquoi, puis renvoie à `DEPLOIEMENT.md` : l'utilisateur fait les étapes sur le serveur, la dev d'abord ; la prod seulement quand la dev lui convient.
- Propose d'ajouter le projet aux notes du serveur (adresses, dossiers, runners), une fois la dev en ligne.
