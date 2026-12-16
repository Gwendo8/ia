# Déploiement de __NOM_PROJET__ (serveur maison)

Pas-à-pas pour mettre __NOM_PROJET__ en ligne sur les VM du serveur maison : conteneurs `api` (Node) et `site` (Caddy) derrière Traefik et le tunnel Cloudflare, base dans le PostgreSQL commun de la VM, déploiement par les workflows GitHub.

- Dev : https://__ADRESSE_DEV__, mise à jour à chaque push sur `main` (`.github/workflows/dev.yml`).
- Prod : https://__ADRESSE__, mise à jour par le bouton « Prod — déployer » de l'onglet Actions de GitHub (`.github/workflows/prod.yml`), seulement pour un commit déjà passé en dev.

Ce qui est entre `<…>` est à remplacer par les vraies valeurs (voir les notes du serveur). Aucun secret ne s'écrit dans ce fichier.

Ordre : d'abord la **VM dev** (étapes 1 à 6), la prod ensuite (étape 7), quand la dev convient.

## 0. Déjà fait

- Fichiers Docker (`compose.yaml`, `server/Dockerfile`, `client/Dockerfile`, `client/Caddyfile`, `.dockerignore`), workflows `dev.yml` et `prod.yml`, script `installer-runner.sh`.

## 1. Accéder à la VM

Tailscale allumé sur le poste, puis `ssh dev` (ou `ssh prod`). Les VM s'administrent en `root`.

## 2. Adresse dans Cloudflare

1. https://one.dash.cloudflare.com, **Réseaux** (Networks), puis **Tunnels**.
2. Le tunnel de la VM dev, onglet **Routes**, **Add route** :
   - Subdomain : le début de `__ADRESSE_DEV__` ; Domain : la suite ;
   - Path : vide ; Service URL : `http://traefik:80` (Traefik trie ensuite entre les projets).
3. Vérifier : https://__ADRESSE_DEV__ répond « 404 page not found » (Traefik) tant que le projet n'est pas lancé.

## 3. Code et dossiers

Copier le script sur la VM, depuis le poste (dans le dossier du projet) : `scp installer-runner.sh dev:/root/installer-runner-__NOM_PROJET__.sh`

Premier passage, sur la VM :

```bash
bash /root/installer-runner-__NOM_PROJET__.sh vm-dev-__NOM_PROJET__ dev __ADRESSE_DEV__
```

Il clone le code dans `/opt/__NOM_PROJET__`, crée `/srv/__NOM_PROJET__` et s'arrête : il attend les réglages.

## 4. Base et réglages, en une fois

Le mot de passe de la base est tiré au hasard et écrit directement dans le `.env` : jamais tapé ni affiché. Ajouter dans le bloc les autres réglages obligatoires en production de `server/.env.example` (clés d'e-mail…).

```bash
umask 077
MDP=$(tr -dc a-f0-9 </dev/urandom | head -c 48)
docker exec -i postgres psql -U postgres -v ON_ERROR_STOP=1 -c "CREATE ROLE __NOM_PROJET__ LOGIN PASSWORD '$MDP';" -c "CREATE DATABASE __NOM_PROJET__ OWNER __NOM_PROJET__;"
cat > /srv/__NOM_PROJET__/.env <<FIN
NODE_ENV=production
PORT=3000
TRUST_PROXY=2
DATABASE_URL=postgres://__NOM_PROJET__:$MDP@postgres:5432/__NOM_PROJET__
CORS_ORIGIN=https://__ADRESSE_DEV__
FIN
unset MDP
chgrp github /srv/__NOM_PROJET__/.env && chmod 640 /srv/__NOM_PROJET__/.env
grep -oE '^[A-Z_]+=' /srv/__NOM_PROJET__/.env    # noms seulement, sans les valeurs
```

- `TRUST_PROXY=2` : tunnel Cloudflare puis Traefik. Sans lui, tous les visiteurs partagent les mêmes compteurs anti-abus.
- Le compte `__NOM_PROJET__` est propriétaire de sa base : les migrations peuvent y installer une extension.

## 5. Runner

1. Jeton : https://github.com/__DEPOT__/settings/actions/runners/new, **Linux**, **x64**, la suite après `--token` dans la ligne `./config.sh` (valable 1 heure).
2. Second passage du script :

   ```bash
   echo "<JETON>" | bash /root/installer-runner-__NOM_PROJET__.sh vm-dev-__NOM_PROJET__ dev __ADRESSE_DEV__
   ```

3. Attendu : `Active: active (running)` et `git par le compte github : ok` ; sur GitHub, le runner en vert.

## 6. Premier déploiement

- Dès qu'il est en ligne, le runner prend l'exécution en attente de « Dev — tester et déployer » (sinon : onglet Actions de GitHub, **Run workflow**, ou un push sur `main`).
- Le workflow lance lint et tests, puis le runner reconstruit les conteneurs et attend que `/api/health` réponde.
- En cas d'échec : copier le journal de l'étape en rouge à Claude. Sur la VM : `cd /opt/__NOM_PROJET__ && docker compose logs --tail 80 api`.
- Vérifier : https://__ADRESSE_DEV__ et https://__ADRESSE_DEV__/api/health, sur l'ordinateur et sur le téléphone.
- Vérifier que les mises à jour arriveront tout de suite sur les téléphones : `curl -sI https://__ADRESSE_DEV__/ | grep -i cache-control` doit afficher `cache-control: no-cache`. Sinon, Cloudflare garde l'ancienne version 4 h : régler le domaine sur « Caching → Configuration → Browser Cache TTL → Respect Existing Headers » (une fois par domaine, voir les notes du serveur).

## 7. Prod

Refaire les étapes 2 à 6 sur la **VM prod** (`ssh prod`), avec :

- la route `__ADRESSE__` dans le tunnel de la VM prod ;
- le script lancé **sans adresse** : `bash /root/installer-runner-__NOM_PROJET__.sh vm-prod-__NOM_PROJET__ prod` (la prod prend l'adresse par défaut de `compose.yaml`) ;
- `CORS_ORIGIN=https://__ADRESSE__` dans le `.env` ;
- puis le déploiement par le bouton : onglet Actions, « Prod — déployer », **Run workflow**.
- vérifier l'adresse de la prod comme à l'étape 6 (santé, `cache-control: no-cache`, ordinateur et téléphone).

## Mettre à jour à la main (sans GitHub)

```bash
cd /opt/__NOM_PROJET__ && git pull && APP_COMMIT=$(git rev-parse --short HEAD) docker compose up -d --build
```

## État

À compléter à chaque étape faite (date, ce qui a été vérifié).
