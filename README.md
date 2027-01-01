# ia : mes plugins ia-kit et jeu-kit

Mes plugins Claude Code : skills, commandes, agents et hooks réutilisables d'un projet à l'autre.

| Plugin | Pour quoi | Lancer l'équipe |
| --- | --- | --- |
| **ia-kit** | Les applis web | `/ia-kit:chef` |
| **jeu-kit** | Les jeux vidéo | `/jeu-kit:chef-jeu` |

Le nom du plugin est toujours devant la commande ou l'agent : c'est ce qui distingue les deux équipes.

🗺️ **[Voir la carte des plugins](https://gwendo8.github.io/ia/carte.html)** : tout ia-kit d'un coup d'œil (agents, commandes, outils, gardiens), avec l'équipe de jeu-kit. Elle est refaite à chaque commit par `.githooks/pre-commit` et mise en ligne par GitHub Pages à chaque push.

## Utilisation

### Installer (une fois par ordinateur, Mac comme Windows)

Dans un terminal :

```bash
claude plugin marketplace add Gwendo8/ia
claude plugin install ia-kit@gwendo8
claude plugin install jeu-kit@gwendo8    # en plus, pour créer des jeux
```

**Pour les jeux, installe les deux plugins** : jeu-kit marche seul, mais sans ia-kit il perd le chercheur et les hooks (détail dans « Ce que jeu-kit utilise en plus »). Pour les applis web, ia-kit suffit.

> ⚠️ `/plugin` ne marche pas dans l'extension VS Code : toujours passer par `claude plugin ...` dans un terminal.

**Où un plugin est actif (la « portée »)** : par défaut, il s'installe pour **tous tes projets** de l'ordinateur (portée `user`), sans rien à refaire projet par projet. Les commandes ne se lancent que si tu les tapes, et les hooks de synchro d'ia-kit ne font rien sans `PROJET.md` et celui de surveillance ne parle qu'aux agents `back`, `front` et `auditeur` (et `developpeur`, `artiste` et `testeur` de jeu-kit), ou à la conversation principale quand elle devient lourde : il ne gêne donc pas les autres projets. Les hooks `reperage-erreurs`, `rappel-deploiement` et `retard-github` d'ia-kit, eux, sont actifs partout, et c'est voulu : une erreur peut revenir dans n'importe quel projet, et n'importe quel projet peut être en retard sur GitHub (sans dépôt GitHub, `retard-github` ne fait rien). Deux autres portées existent, à installer depuis le dossier du projet :

| Portée | Où il est actif | Pour qui |
| --- | --- | --- |
| `user` (par défaut) | Tous tes projets | Toi seule |
| `project` (`--scope project`) | Ce projet seulement | Toi et quiconque récupère le projet (noté dans `.claude/settings.json`, versionné) |
| `local` (`--scope local`) | Ce projet seulement | Toi seule, sans partage |

Pour démarrer un nouveau projet : ouvre un terminal dans son dossier, lance `claude`, puis `/ia-kit:chef`. Si l'idée est encore floue, commence par `/ia-kit:cahier-des-charges <ton idée>` : il en discute avec toi et écrit `CAHIER-DES-CHARGES.md`, que tu donnes ensuite au chef (`/ia-kit:chef CAHIER-DES-CHARGES.md`).

Pour reprendre un projet en cours (nouvelle conversation entre deux étapes) : `/clear` puis `/ia-kit:chef`. Le chef lit `PROJET.md` (le sommaire), résume où on en est et continue à l'étape suivante, sans refaire le cadrage.

Prérequis : **Node.js 22.13 ou plus** (le MCP pgadmin en a besoin) et, pour ce MCP, **pgAdmin** installé avec ses serveurs enregistrés.

ia-kit n'a pas de numéro de version dans `plugin.json` : Claude Code prend le code du dernier commit (le SHA), donc chaque push est une nouvelle version, sans rien à changer à la main. jeu-kit, lui, a un numéro à augmenter à chaque modification (voir « Contenu de jeu-kit »).

Mettre à jour après un push, puis relancer Claude Code :

```bash
claude plugin marketplace update gwendo8   # récupère le catalogue à jour depuis GitHub
claude plugin update ia-kit@gwendo8        # installe la nouvelle version d'ia-kit
claude plugin update jeu-kit@gwendo8
```

Inutile sur le poste où le catalogue a été ajouté depuis le dossier local (`claude plugin marketplace add /chemin/vers/ia`) : les plugins y sont lus directement dans le dossier, relancer Claude Code suffit (`claude plugin marketplace list` montre la source : « Folder » ou GitHub). Attention, sur ce poste, une modification en cours dans `ia` s'applique à tous tes projets dès la relance, même sans commit.

### Contenu d'ia-kit (applis web)

| Élément | Type | À quoi ça sert |
| --- | --- | --- |
| `/cahier-des-charges` | commande | Part de ton idée de projet, te pose des questions thème par thème, puis rédige `CAHIER-DES-CHARGES.md` (à donner ensuite à `/chef`). Ne fait aucun choix technique. |
| `/chef` | commande | Chef de projet : cadre un nouveau projet, découpe le travail et dirige les agents spécialistes, et reprend un projet en cours depuis `PROJET.md`. Si le projet sort de la stack habituelle (autre langage), s'arrête et décide avec toi avant de lancer squelettes ou agents. Choisit pour chaque étape qui fait le travail (son agent ou lui-même) avec la règle `regles/qui-fait-le-travail.md`, et quand il le fait lui-même, applique en entier le fichier de l'agent. Découpe les étapes longues (`back`, `front`, `auditeur`) en blocs, un agent par bloc. Crée le `README.md` du projet au cadrage (page d'accueil du dépôt) et le relit à la livraison. Commite lui-même chaque étape validée (lint et tests verts avant), jamais de push. |
| `/squelette-client` | commande | Crée le squelette du client (React + Vite + Tailwind), avec les tests de bout en bout prêts à l'emploi (Playwright, base de test, un premier parcours). Arguments : `[nom-du-projet] [mono\|separe]`. |
| `/squelette-server` | commande | Crée le squelette du serveur (Node.js + Express + Sequelize). Mêmes arguments. |
| `/bdd` | commande | Lance le spécialiste base de données directement dans la conversation. |
| `/back` | commande | Lance le spécialiste API directement dans la conversation. |
| `/design` | commande | Lance le designer directement dans la conversation. |
| `/front` | commande | Lance le spécialiste front-end directement dans la conversation. |
| `/auditeur` | commande | Lance un audit complet ou ciblé directement dans la conversation. |
| `/mise-en-ligne` | commande | Prépare la mise en ligne du projet sur le serveur maison : copie les modèles de `templates/deploiement/` (Docker, `Caddyfile` avec les en-têtes de sécurité, workflows GitHub dev et prod, script du runner), les adapte au projet (adresses, fichiers envoyés, ouvertures du `Caddyfile` justifiées) et écrit le pas-à-pas `DEPLOIEMENT.md` des étapes sur le serveur. Ne déploie rien et ne touche pas au serveur : ce sont les workflows qui déploient, la dev à chaque push, la prod par bouton. Argument : `[adresse-prod]`. |
| `/etat-serveur` | commande | Bilan de santé du serveur maison joignable en SSH : Proxmox (VM allumées, stockages, température, noyau à redémarrer) et chaque VM (services, runners GitHub, conteneurs Docker, adresses publiques des applis, disque, mémoire, mises à jour, erreurs des dernières 24 h). Lecture seule : ne modifie rien, ne relance rien. Argument : `[hôtes-ssh…]` (par défaut `proxmox`, `dev` et `prod`). |
| `/mesure-agents` | commande | Mesure ce qu'a consommé une session : la conversation principale, chaque agent et ses sous-agents, modèle par modèle (Opus, Sonnet, Haiku), avec le contexte maximal et un équivalent en tarif API. Sert à vérifier qu'un réglage (délégation, blocs…) fait vraiment gagner du quota. Lecture seule. Arguments : `[id-de-session] [dossier-du-projet]`, par défaut la conversation en cours. |
| `/menage-memoire` | commande | Ménage mensuel de la mémoire : relit ton `~/.claude/CLAUDE.md`, le journal des erreurs et la mémoire du projet, revérifie les faits supposés ou faciles à contrôler, repère ce qui est périmé, en double, contradictoire, mal rangé ou trop long, et propose les corrections. Ne modifie rien sans ton accord, point par point. |
| `bdd` | agent | Conçoit le schéma avec toi, puis crée la base, les migrations et les modèles (PostgreSQL + Sequelize). |
| `back` | agent | Définit le contrat de l'API avec toi, puis code les routes, la logique et les tests. |
| `design` | agent | Recherche l'inspiration ciblée sur le projet, te propose trois variantes, puis écrit `DESIGN.md` et les maquettes Figma. Gère aussi les refontes. |
| `front` | agent | Présente son plan avec toi, puis code les écrans React d'après `DESIGN.md`, les maquettes Figma et `API.md`, avec tests, et te donne la liste des écrans à regarder (téléphone et ordinateur). Captures d'écran seulement si tu signales un problème qu'il ne trouve pas. Écrit un parcours de bout en bout (Playwright) à la fin de chaque bloc. |
| `auditeur` | agent | Passe le projet en revue (sécurité, cohérence, qualité, tests, performance, accessibilité), écrit `AUDIT.md` et complète les tests de bout en bout du front (droits, erreurs, parcours manquants). Un nouvel audit range l'ancien dans `audits/` (un fichier daté par audit) et reprend dans `AUDIT.md` les points restés ouverts. Ne corrige pas : indique quel agent doit corriger. |
| `chercheur` | agent | Petit agent en lecture seule, sur Haiku : trouve des fichiers, collecte et extrait des informations, et rend des résultats avec chemin et numéro de ligne. Lancé par la session principale, le chef ou les autres agents pour leurs recherches larges. |
| `pgadmin` | MCP | Lit les bases PostgreSQL à partir des serveurs de pgAdmin (voir ci-dessous). |
| `playwright` | MCP | Navigateur invisible et isolé (jamais ton vrai Chrome) : les agents `design` et `auditeur` s'en servent pour regarder des pages en capture d'écran (inspiration, accessibilité) ; `front` seulement quand tu signales un problème qu'il ne trouve pas dans le code. |
| `projet-sync` | hooks | Gardent `PROJET.md` et les fiches de `fonctionnalites/` à jour tout seuls : en début de conversation (rattrape tes modifications manuelles), à la fin de chaque demande qui a modifié le projet, et à chaque commit (Claude met la documentation à jour et l'ajoute au même commit). Ne font rien dans un projet sans `PROJET.md`. Script : `templates/commun/.husky/projet-sync.sh` (copié dans chaque projet par les squelettes, avec le reste de `.husky/` ; en début de conversation, le hook recopie dans le projet tout fichier de `.husky/` qui diffère du modèle du plugin et te prévient : les fichiers remis à jour sont à commiter). |
| `surveillance-contexte` | hooks | Prévient les agents `back`, `front` et `auditeur`, et `developpeur`, `artiste` et `testeur` de jeu-kit, quand leur contexte dépasse 250 000 tokens (ils relisent tout à chaque réponse, donc consomment beaucoup de quota) : ils terminent la fonctionnalité en cours, mettent `PROJET.md` à jour et rendent la main au chef, qui lance un agent neuf. Prévient aussi la conversation principale à 150 000 tokens : Claude te conseille, à un moment calme, d'ouvrir une nouvelle conversation et te donne le message pour reprendre. Script : `hooks/surveillance-contexte.mjs`. |
| `reperage-erreurs` | hooks | Quand ton message ressemble à une correction (« tu as oublié », « c'est faux », « ça marche pas »…), rappelle à Claude de vérifier s'il a fait une erreur à noter avec le skill `erreurs`. Sans mot repéré, ne fait rien. Script : `hooks/reperage-erreurs.mjs`. |
| `rappel-deploiement` | hooks | Quand ton message parle de déployer, de mise en prod, de mise en ligne ou de push, rappelle à Claude de regarder `.github/workflows/` et la façon de déployer notée dans le projet avant de te donner une commande. Sans mot repéré, ne fait rien. Script : `hooks/rappel-deploiement.mjs`. |
| `rappel-menage` | hooks | Au lancement d'une conversation, si le dernier `/menage-memoire` date de plus de 30 jours, demande à Claude de te le rappeler en une phrase (une fois par jour au plus). Date gardée dans `~/.claude/menage-memoire.json`. Script : `hooks/rappel-menage.mjs`. |
| `retard-github` | hooks | À chacun de tes messages, regarde si le projet est en retard sur GitHub (demande à GitHub au premier message de chaque conversation, puis au plus une fois toutes les 10 minutes par dépôt). En retard et rien en cours en local : Claude te le dit, fait `git pull --ff-only`, puis ta demande. En retard avec des commits pas encore poussés ou des fichiers modifiés pas commités : Claude t'explique et te demande, sans rien récupérer. À jour, sans GitHub ou sans réseau : ne fait rien. Script : `hooks/retard-github.mjs`. |
| `meme-modele` | hooks | Avant de lancer un agent ia-kit ou jeu-kit, compare son modèle à celui de la conversation : si c'est le même, te demande de confirmer (l'agent repartirait de zéro pour le même résultat, règle `regles/qui-fait-le-travail.md`). Agent moins cher ou plus cher : ne fait rien. Script : `hooks/meme-modele.mjs`. |
| `erreurs` | skill | Journal global des erreurs de Claude (`~/.claude/erreurs.md`) : une erreur vue une fois y est notée ; si elle revient, elle devient une règle dans la section « Erreurs à ne pas refaire » de ton `~/.claude/CLAUDE.md` et quitte le journal ; si elle revient malgré la règle, Claude propose un hook. Seul skill du plugin : ici on veut justement qu'il se déclenche sans qu'on y pense (ailleurs, on préfère les commandes). |

**Commande ou agent ?** La commande (`/bdd`) fait travailler la conversation en cours, en dialogue direct avec toi. L'agent (`bdd`) est appelé par `/chef` et travaille dans son coin, puis lui rend compte. C'est le même fichier d'instructions dans les deux cas.

**Quel modèle ?** `front` et `back` (agents et commandes `/front` et `/back`) tournent sur **Sonnet**, car ils représentent l'essentiel de la consommation d'un projet (environ 77 % des tokens sur Platine) et que leur travail est surtout du code. Les autres (`bdd`, `design`, `auditeur`, agents et commandes) tournent sur **Opus**, là où le jugement compte le plus (schéma, créativité, détection de failles). Un petit agent en lecture seule fait les recherches larges à leur place : `chercheur` sur **Haiku** (trouver, collecter, extraire), presque gratuit. Mesuré sur Platine (audit cohérence et qualité, ~18 500 lignes) : avec le `chercheur`, l'audit a coûté à peu près autant qu'Opus seul (3,28 $ contre 3,43 $ en tarif API, dont 0,06 $ pour deux `chercheur`), mais le contexte d'Opus est resté à 187 000 tokens au lieu de 238 000, loin de l'alerte. Le vrai gain de la délégation est donc la place gardée dans le contexte, pas le quota. Comprendre du code reste le travail de l'agent lui-même : sur Platine, le confier à un sous-agent Sonnet coûtait plus de quota que de le lire soi-même. Ce même essai a montré qu'un agent qui lit moins juge moins bien : l'auditeur juge donc les rôles des couches sur le corps des fonctions, pas sur les imports seuls. Les spécialistes, le chef et la session principale le lancent pour toute recherche large (règle commune 13 des agents), gardent pour eux la réflexion, la décision et l'écriture du code (pour une modification, le `chercheur` trouve les endroits concernés, puis l'agent lit lui-même seulement ces passages, car l'outil de modification exige qu'il ait lu le fichier), et relisent eux-mêmes les passages qui fondent une décision, car un petit modèle peut rater un fichier ou mal résumer. Le seuil : déléguer dès qu'une tâche demande de lire plus d'environ 1 000 lignes sans les modifier. En dessous, lancer un agent consommerait plus que la lecture (sur Platine, une vérification de 800 lignes a coûté à peu près autant déléguée que lue directement ; estimation à ajuster après un audit complet). Le modèle est fixé dans chaque fichier, il ne dépend pas de celui de ta session. Pour changer : la ligne `model:` en tête du fichier de l'agent (et de la commande correspondante). Pour une commande, le réglage ne vaut que pour la réponse qui suit son lancement (documentation de Claude Code, vérifié le 2026-11-18) : la conversation reprend ensuite le modèle de la session. C'est voulu : avec chaque commande de spécialiste, la conversation réfléchit et décide avec toi sur le modèle de ta session, puis compare ce modèle à celui de l'agent. Agent moins cher (session Opus, `front` ou `back` sur Sonnet) : elle fait les petites modifications et confie un gros travail à l'agent avec un brief précis, puis relit son résultat avant le commit. Même modèle : elle fait tout elle-même, l'agent devrait tout relire pour rien. Agent plus cher (session Sonnet, `bdd`, `design` ou `auditeur` sur Opus) : elle juge, et confie à l'agent le gros travail où le jugement compte. Elle te dit à chaque fois ce qu'elle a choisi. Cette règle est écrite une seule fois, dans `plugins/ia-kit/regles/qui-fait-le-travail.md` : chaque commande de spécialiste contient seulement une ligne qui renvoie vers ce fichier, et le hook `pre-commit` bloque une commande qui l'oublierait (une nouvelle commande est donc vérifiée d'office).

**Pourquoi des blocs ?** Un agent relit toute sa conversation à chaque réponse : plus elle s'allonge, plus il consomme de quota. Pour `back`, `front` et `auditeur`, le chef découpe donc le travail restant, une fois le plan ou le contrat validé, en blocs d'environ 50 appels (250 000 tokens de contexte) : 3 à 5 écrans, 2 ou 3 groupes de routes, ou un axe d'audit. Chaque bloc a son agent, qui repart de `PROJET.md` et de la note de passage laissée par le précédent. Les agents gardent aussi leur contexte léger : lecture partielle des gros documents, sorties longues dans un fichier, une seule passe de captures par bloc.

**Le MCP pgadmin** donne à Claude quatre outils : `lister_serveurs`, `lister_bases`, `decrire_base` et `requete`.

- Il lit la liste des serveurs dans pgAdmin (sans jamais la modifier ni lire les mots de passe).
- Les mots de passe viennent du fichier standard de PostgreSQL : `~/.pgpass` (Mac) ou `%APPDATA%\postgresql\pgpass.conf` (Windows). En local, souvent inutile.
- **Lecture seule partout**, sauf sur une base de test : nom en `_test` **et** serveur local.
- Si pgAdmin est rangé ailleurs que d'habitude, indiquer le chemin de `pgadmin4.db` dans la variable d'environnement `PGADMIN_DB`.

**Les hooks en node passent par `hooks/node.sh`.** Sur Mac, une application lancée depuis le Dock (VS Code, Cursor) ne lit pas `~/.zshrc` : son PATH ne contient ni Homebrew ni nvm, et `node` y est introuvable. Le lanceur cherche `node` dans le PATH, puis dans nvm (la version du `.nvmrc` du projet si elle est installée, sinon la plus récente), puis dans Homebrew. Sans `node`, il se tait, pour ne jamais bloquer le travail. Le pre-commit du dépôt le charge aussi, pour trouver `node` et `npm`.

**Le hook surveillance-contexte** tourne après chaque appel d'outil d'un agent `back`, `front` ou `auditeur`, ou `developpeur`, `artiste` ou `testeur` de jeu-kit (jamais pour les autres agents), et à chaque message que tu envoies dans la conversation principale.

- **Mesure** : il lit dans le fichier de session de l'agent la taille de son contexte à sa dernière réponse. Ce format n'est pas garanti par Claude Code : si le fichier est illisible, il compte les appels d'outils et prévient à 50.
- **Message** : au seuil, il ajoute à côté du résultat d'outil un message qui demande à l'agent de finir sa fonctionnalité, de mettre `PROJET.md` à jour et de rendre son compte rendu avec ce qui reste à faire. Il le répète tous les 10 appels si l'agent continue. Les agents savent que ce message est légitime (section « Garder un contexte léger » de leur fichier).
- **Conversation principale** : au-delà de 150 000 tokens (seuil plus bas que pour les agents, car elle sert surtout à discuter et décider), il demande à Claude de te conseiller d'ouvrir une nouvelle conversation, à un moment calme (tâche en cours terminée d'abord), avec le message à coller pour reprendre. Rappel tous les 20 messages si tu continues. Ajouté le 2026-12-16 : avant, personne ne surveillait la conversation principale, et il fallait le demander soi-même.
- **Réglage** : `IA_KIT_SEUIL_CONTEXTE` (250 000 par défaut, agents), `IA_KIT_SEUIL_CONVERSATION` (150 000, conversation principale) et `IA_KIT_SEUIL_APPELS` (50, pour le repli des agents), à poser dans l'environnement avant de lancer `claude`.
- Il ne bloque jamais rien : en cas d'erreur, il se tait.

**Le journal des erreurs** (hook `reperage-erreurs` + skill `erreurs`) sert à ne pas refaire deux fois la même erreur, quel que soit le projet.

- **Le réveil** : un hook ne comprend pas le sens d'un message. Il cherche des tournures typiques d'une correction (des tournures entières plutôt que des mots seuls comme « non » ou « erreur », qui déclencheraient pour rien) et, s'il en trouve, glisse un rappel d'une ligne à Claude, qui juge si c'est vraiment une erreur. Les erreurs que Claude découvre lui-même (corrigées seul, révélées par un test, un audit, un bug trouvé plus tard) passent par une consigne du `~/.claude/CLAUDE.md` global (« dis-le et note-la »), car aucun hook ne peut les repérer.
- **Les paliers** : journal (vue une fois) → règle dans le CLAUDE.md global (revenue dans une autre conversation ; répétée dans la même, elle reste au journal) → hook proposé (revenue malgré la règle). Avant d'ajouter une règle, Claude regarde si une règle existante dit déjà la même chose, pour l'élargir plutôt qu'en ajouter une.
- **Le ménage** : `/menage-memoire`, rappelé chaque mois par le hook `rappel-menage`, fusionne les règles qui se ressemblent, retire les lignes du journal jamais revenues, et fait respecter un **plafond de 10 règles** dans « Erreurs à ne pas refaire », chacune en une ou deux phrases (au-delà, une règle n'entre qu'en en fusionnant ou en retirant une autre).
- **Coût** : le journal n'est jamais lu au démarrage, Claude cherche dedans seulement quand une erreur arrive. Seules les erreurs passées en règle sont lues à chaque conversation (une ligne chacune).
- Le journal et la section « Erreurs à ne pas refaire » vivent dans `~/.claude/`, hors du dépôt : ils sont propres à chaque ordinateur.

**Le hook retard-github** tourne à chacun de tes messages, dans tous les projets.

- **Comparer** : il compare ta branche à la branche qu'elle suit sur GitHub. Il demande à GitHub ce qui a changé (`git fetch`, qui ne touche à rien en local) au premier message de chaque conversation, puis au plus une fois toutes les 10 minutes par dépôt ; entre deux, il compare avec ce que le dernier fetch a rapporté. Le retard est donc rappelé à chaque message tant qu'il n'est pas récupéré. Le premier message d'une conversation interroge toujours GitHub : on ouvre souvent une nouvelle conversation en changeant d'ordinateur, le moment où le retard arrive le plus. L'heure et la conversation du dernier fetch sont gardées dans `.git/ia-kit-dernier-fetch`, jamais commité.
- **Quota** : le hook tourne sur ton ordinateur, en dehors de Claude. Synchro, il n'envoie rien à Claude (zéro token) ; en retard, une phrase d'environ 80 tokens.
- **Ce qu'il ne règle pas** : le retard peut toujours arriver, car Claude commite à chaque étape et c'est toi qui pousses. Si tu travailles sur un autre ordinateur avant d'avoir poussé celui-ci, les deux versions divergent. Le hook ne l'empêche pas : il le repère, et Claude te demande au lieu de fusionner tout seul.
- **Sans réseau ou sans accès** : le fetch abandonne au bout de 8 secondes, sans jamais demander de mot de passe, et le hook se tait.

**Le hook meme-modele** tourne avant chaque lancement d'agent (outil `Agent`), seulement pour les agents ia-kit et jeu-kit.

- **Modèle de la conversation** : lu dans son fichier de session (dernière réponse). **Modèle de l'agent** : celui demandé au lancement, sinon la ligne `model:` de son fichier (`inherit` = même modèle que la conversation).
- **Même famille** (Opus et Opus, Sonnet et Sonnet…) : fenêtre de confirmation, avec la raison. Tu acceptes si tu veux vraiment cet agent ; sinon Claude fait le travail lui-même.
- Il ne bloque jamais à tort : modèle introuvable ou inconnu, erreur → il se tait. C'est le palier 3 du journal des erreurs : la règle seule n'avait pas suffi (agent `bdd` lancé depuis une conversation Opus sur Mijote).

**Les hooks projet-sync** gardent `PROJET.md` et les fiches à jour, même après tes modifications à la main.

- **Sommaire et fiches** : `PROJET.md` est le sommaire du projet, relu à chaque `/chef` : pour chaque fonctionnalité, 4 lignes au plus (statut, fichiers principaux, lien vers sa fiche), plus les décisions et pièges communs et le journal. Le détail de chaque fonctionnalité est dans sa fiche, `fonctionnalites/<nom>.md`, lue seulement quand on travaille dessus. La fiche décrit l'état actuel (on réécrit au lieu d'empiler des ajouts datés), et un piège attaché à une ligne de code va en commentaire à cet endroit. Pourquoi : sur Platine, la partie « Fonctionnalités » faisait 92 000 caractères, dont 70 000 de détails relus à chaque reprise. Règle complète : `plugins/ia-kit/regles/projet-md.md`.

- **Point de synchro** : la dernière ligne de `PROJET.md` est un commentaire invisible qui contient une empreinte git de tous les fichiers au moment de la dernière mise à jour. Le script compare le projet à cette empreinte pour savoir ce qui a changé, que ce soit commité ou non. Ne pas modifier cette ligne.
- **Début de conversation** : s'il y a eu des changements depuis, Claude en reçoit la liste et met `PROJET.md` à jour. Il demande le pourquoi d'une modification manuelle au lieu de l'inventer, et pose aussi les questions laissées en attente (« ❓ à demander »).
- **Fin de chaque demande** : si du code a changé sans que `PROJET.md` ni aucune fiche suive, Claude est relancé **une seule fois** pour le mettre à jour. Si rien n'a changé, rien ne se passe (aucun coût).
- **Commit** (pre-commit Husky du projet) : si la documentation n'a pas suivi, le script lance `claude -p`, qui la met à jour (une quinzaine de secondes). `PROJET.md`, `JOURNAL.md` et `fonctionnalites/` sont ajoutés au même commit. Une raison inconnue devient « ❓ à demander ». Si Claude est indisponible, le commit est bloqué (contournement : `git commit --no-verify`).
- **Tout le monde peut écrire `PROJET.md` et les fiches** (chef, agents, toi) : on relit juste avant d'écrire et on ne touche qu'à ce qui concerne son travail. En dépôts séparés, chaque dépôt a son propre `PROJET.md` et ses fiches.
- **Journal court** : le journal de `PROJET.md` garde les 10 dernières étapes, une phrase chacune ; les plus anciennes partent à la fin de `JOURNAL.md`, qui n'est pas relu à la reprise. `PROJET.md` est relu à chaque `/chef` : un journal sans limite finissait par peser plus que tout le reste (55 % du fichier sur le portfolio).
- Ignorés : la documentation elle-même (`PROJET.md`, `JOURNAL.md`, `fonctionnalites/`), les fichiers de verrouillage et tout ce que `.gitignore` exclut (`node_modules`, `dist`, `.env`…). Le `claude -p` du commit tourne avec `IA_KIT_SYNC_OFF=1`, pour ne pas redéclencher les hooks en boucle.
- **Projet créé avant ces hooks** : les hooks de conversation marchent déjà. Pour le commit, copier `templates/commun/.husky/projet-sync.sh` dans le `.husky/` du projet et ajouter la ligne `sh .husky/projet-sync.sh commit` à `.husky/pre-commit`. Pour commiter depuis VS Code ou Cursor ouvert par le Dock (PATH réduit, `npx: command not found`), copier aussi `templates/commun/.husky/path.sh` et mettre `. .husky/path.sh` en première ligne de `.husky/pre-commit`.

### Contenu de jeu-kit (jeux vidéo)

Chaque agent a une commande du même nom : les deux suivent le même texte, seule la façon de travailler change (voir « Commande ou agent ? » sous le tableau).

| Élément | Type | À quoi ça sert |
| --- | --- | --- |
| **/chef-jeu** | commande | Chef de projet : cadre un nouveau jeu ou reprend un jeu en cours, puis dirige les agents spécialistes. Fait les commits, jamais les agents. C'est la seule commande sans agent. |
| **/game-designer** | commande | Lance le game designer directement dans la conversation. |
| **/developpeur** | commande | Lance le développeur directement dans la conversation. |
| **/artiste** | commande | Lance l'artiste directement dans la conversation. |
| **/testeur** | commande | Lance le testeur directement dans la conversation. |
| **/juriste** | commande | Lance le contrôle des droits directement dans la conversation. |
| **game-designer** | agent | Définit avec toi les règles, l'équilibre et ce qui rend le jeu amusant. Écrit `GAMEPLAY.md`. Tourne sur Opus. |
| **developpeur** | agent | Code le jeu (Godot par défaut), branche les modèles et les sons, écrit un essai automatique par fonctionnalité. Tourne sur Sonnet. |
| **artiste** | agent | Crée les modèles 3D, images, menus et sons, à part : un premier modèle, puis des variantes à choisir. Écrit `STYLE.md`. Tourne sur Opus. |
| **testeur** | agent | Cherche les bugs, vérifie chaque problème et écrit `AUDIT.md`. Ne corrige pas. Tourne sur Opus. |
| **juriste** | agent | Contrôle les licences, les marques et les crédits. Tient `CREDITS.md` à jour. Tourne sur Sonnet. |

**Commande ou agent ?** La commande (`/jeu-kit:artiste`) fait travailler la conversation en cours, en dialogue direct avec toi. L'agent (`artiste`) est appelé par `/jeu-kit:chef-jeu`, travaille dans son coin, puis lui rend compte. C'est le même fichier d'instructions dans les deux cas.

**Quel modèle ?** Le modèle indiqué est celui de l'agent. Une commande garde le modèle de ta conversation.

- **Nouveau jeu** : `/jeu-kit:chef-jeu <ton idée>`. **Jeu en cours** : ouvre son dossier et lance `/jeu-kit:chef-jeu`. **Petite modif** : appelle directement un spécialiste, par exemple `/jeu-kit:developpeur`, c'est plus léger pour le quota.
- **Règles communes** : le bloc est identique dans les cinq agents de jeu-kit, et différent de celui d'ia-kit. Le modifier dans les cinq à la fois.
- **Version** : `plugins/jeu-kit/.claude-plugin/plugin.json` a un numéro de version. L'augmenter à chaque modification, sinon les postes qui installent depuis GitHub ne reçoivent pas la mise à jour.
- **Contrôles avant commit** : la carte montre jeu-kit, mais les contrôles du pre-commit ne couvrent que ia-kit. Pour jeu-kit, vérifier à la main ce tableau et les règles communes, puis lancer `claude plugin validate plugins/jeu-kit`.

#### Les outils de l'équipe

| Outil | Quand l'équipe s'en sert |
| --- | --- |
| **Blender par script** | En premier choix, pour tous les modèles : aucune fenêtre ne s'ouvre. |
| **Blender MCP** | Pour retoucher en direct une scène ouverte dans ton Blender, si tu le demandes. À installer à part. |
| **Poly Haven** | Pour les matières et les éclairages : gratuits, vente permise (CC0). |
| **UniRig** | Pour donner un squelette à un personnage qui n'en a pas. Demande une carte graphique NVIDIA d'au moins 8 Go. À installer à part. |
| **Bibliothèques Python** | Avec Blender par script : `numpy`, `scipy`, `scikit-image`, `pillow`, `opencv-python-headless`, `manifold3d`, `meshoptimizer`. |
| **Renderpeople** | Pour de vraies personnes scannées, déjà prêtes à bouger. Crédit obligatoire, et jamais dans un outil d'IA (mention « NoAI »), UniRig compris. |
| **Microsoft Rocketbox** | Pour les animations des personnages. |
| **MakeHuman** | Pour des têtes et des corps inventés. |
| **VoxCPM2** | Pour des voix inventées. Environ 6 Go à télécharger. |
| **Vosk** et **multilingual-e5-small** | Pour répondre au jeu au micro : l'un écrit ce que dit le joueur, l'autre en trouve le sens. |
| **Inter** | Police des textes sur les modèles et les images. |
| **Techniques d'un rendu réaliste** | Une liste que l'artiste reprend à chaque visuel réaliste : matières, lumière, effet de vitesse, particules, couleurs. Rien à installer. |
| **Boucle avec une image cible** | Pour améliorer l'ambiance d'une scène : l'artiste vise une image, un critique note chaque essai, 3 tours au plus. Méthode reprise de [dream-loop](https://github.com/achimala/dream-loop), rien à installer. L'image cible n'entre jamais dans le jeu. |

Hunyuan3D est exclu : sa licence interdit l'usage dans l'Union européenne. Les consignes sont dans les agents artiste et developpeur (Vosk et multilingual-e5-small), les licences dans l'agent juriste.

#### Ce que jeu-kit utilise en plus

**ia-kit est recommandé** : jeu-kit marche seul, mais il n'est complet qu'avec ia-kit installé à côté. Les trois skills du compte Claude sont facultatifs.

- **D'ia-kit, l'agent `chercheur`** : il fait les recherches larges, sur Haiku, pour économiser le quota.
- **D'ia-kit, les hooks** : ils tournent aussi pendant un jeu. Par exemple, `surveillance-contexte` prévient `developpeur`, `artiste` et `testeur` quand leur contexte devient trop lourd, `meme-modele` te demande confirmation avant un agent qui tourne sur le modèle de la conversation, et `projet-sync` tient `PROJET.md` à jour si le jeu a ce fichier.
- **De ton compte Claude, trois skills** : `nouveau-jeu` (questions de départ, pour `chef-jeu`), `visuels-de-jeu` (méthode des visuels, pour `artiste`) et `jeu-publiable` (liste des contrôles, pour `juriste`).

## Compléments à installer (une fois par ordinateur)

Les agents `design` (frontend-design), `front` et `auditeur` (Impeccable, Vercel) utilisent ces skills s'ils sont installés. Sinon, ils le signalent en une phrase avec la commande d'installation, puis font sans. Ils s'installent sur la machine, pas sur le compte : à refaire sur chaque poste.

Dans un terminal :

```bash
claude plugin marketplace add anthropics/claude-code
claude plugin install frontend-design@claude-code-plugins
claude plugin marketplace add pbakaus/impeccable
claude plugin install impeccable@impeccable
# Skill de Vercel : un seul fichier, qui télécharge ses règles à jour à chaque usage
mkdir -p ~/.claude/skills/web-design-guidelines && curl -fsSL https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md -o ~/.claude/skills/web-design-guidelines/SKILL.md
```

## Structure

```
.claude-plugin/marketplace.json   # déclare les plugins du dépôt
plugins/jeu-kit/                  # équipe pour les jeux vidéo
├── .claude-plugin/plugin.json    # infos du plugin et numéro de version
├── commands/<nom>.md             # chef-jeu et une commande par agent
└── agents/<nom>.md               # les cinq spécialistes
plugins/ia-kit/                   # équipe pour les applis web
├── .claude-plugin/plugin.json    # infos du plugin (nom, description…)
├── skills/<nom>/SKILL.md         # skills, utilisés automatiquement par Claude (erreurs)
├── commands/<nom>.md             # commandes /slash
├── agents/<nom>.md               # sous-agents
├── scripts/                      # scripts lancés par les commandes (mesure-agents.mjs)
├── templates/                    # modèles copiés par /squelette-client, /squelette-server et /mise-en-ligne
│                                 #   (commun/.husky/projet-sync.sh = script des hooks projet-sync)
│                                 #   (commun/.husky/commit-msg = retire Co-Authored-By Claude des commits)
│                                 #   (commun/.husky/path.sh = retrouve node, npx et claude quand le PATH est réduit)
│                                 #   (e2e/ = configuration des tests de bout en bout Playwright)
│                                 #   (deploiement/ = copié par /mise-en-ligne : Docker, Caddy avec les en-têtes
│                                 #    de sécurité, workflows GitHub dev et prod, script du runner, DEPLOIEMENT.md)
├── .mcp.json                     # déclare les serveurs MCP du plugin
├── mcp/pgadmin/                  # code du MCP pgadmin (dist/ = version compilée, commitée)
└── hooks/                        # hooks (actions automatiques)
    ├── hooks.json                #   déclaration des hooks
    ├── node.sh                   #   lanceur : trouve node même quand le PATH est réduit
    ├── surveillance-contexte.mjs #   script du hook surveillance-contexte
    ├── reperage-erreurs.mjs      #   script du hook reperage-erreurs
    ├── rappel-menage.mjs         #   script du hook rappel-menage
    ├── retard-github.mjs         #   script du hook retard-github
    └── meme-modele.mjs           #   script du hook meme-modele
```

## Développer

- **Activer les hooks git** (une fois par poste où on développe) :

  ```bash
  git config core.hooksPath .githooks
  ```

  (Ce sont les hooks git **de ce dépôt**, pour développer le plugin ; à ne pas confondre avec les hooks projet-sync, qui tournent dans tes projets.)
  Le hook `pre-commit` fait alors quatre choses avant chaque commit :
  - il **bloque** le commit si le tableau « Contenu d'ia-kit » ne correspond plus au plugin ia-kit, dans les deux sens : élément (commande, agent, skill, MCP, hooks) sans sa ligne, ou ligne d'un élément supprimé (script `.githooks/verifier-readme.js`) ;
  - il **bloque** le commit si un agent n'a pas le bloc « Règles communes » ou si ce bloc n'est plus identique dans tous les agents. Seuls les agents de lecture (aujourd'hui le `chercheur`) en sont dispensés : ils sont listés dans la variable `AGENTS_LECTURE` du hook. Un nouvel agent est donc vérifié d'office ; pour un nouvel agent de lecture, ajouter son nom à cette liste (le hook le rappelle s'il bloque) ;
  - il **bloque** le commit si une commande de spécialiste (elle fait appliquer un agent « directement dans cette session ») ne renvoie pas vers `regles/qui-fait-le-travail.md`, la règle commune qui dit quand la conversation fait le travail elle-même et quand elle le confie à l'agent ;
  - si le code du MCP pgadmin a changé, il **relance la compilation** (`npm run build`) et ajoute `dist/` au commit.

- **Hook Claude de ce dépôt** (`.claude/settings.json`, actif tout seul quand Claude travaille ici) : à la fin d'une demande où Claude a modifié des fichiers du plugin sans toucher au README, il est relancé une fois pour vérifier que le README décrit toujours la réalité (descriptions, structure, explications). Le pre-commit ne vérifie que le tableau ; ce hook s'occupe du sens. Il ne couvre pas tes modifications manuelles.

- **Pourquoi compiler le MCP** : le plugin installé ne fait pas de `npm install`. Il lance directement `dist/pgadmin-mcp.js`, un fichier unique qui contient le code et toutes ses dépendances. C'est ce fichier qui est commité : s'il n'est pas recompilé, la modification n'arrive jamais chez l'utilisateur. Sans le hook, compiler à la main : `cd plugins/ia-kit/mcp/pgadmin && npm run build`.

## Règles

- On modifie **uniquement dans ce dépôt**, jamais dans un projet qui utilise le plugin (les fichiers installés sont écrasés à chaque mise à jour).
- Aucun secret dans le dépôt : utiliser des variables d'environnement (`${MON_TOKEN}`).
- Tester en local avant de push : `claude plugin marketplace add /chemin/vers/ia`.
- **Tout nouvel élément d'ia-kit (commande, agent, MCP, hook, skill…) s'ajoute au tableau « Contenu d'ia-kit », et tout nouvel élément de jeu-kit au tableau « Contenu de jeu-kit »**, dans le même commit.
- Agents : le bloc « Règles communes » est copié à l'identique en tête de chaque agent (un agent ne voit que son propre fichier). **Le modifier dans tous les agents à la fois.** Chaque agent sert au démarrage comme pour faire évoluer ou corriger le projet ; il lit tout le projet mais ne modifie que sa partie.
