# jeu-kit

Une équipe d'agents pour créer des jeux vidéo, sur le modèle d'ia-kit.

| Commande | Rôle | Modèle de l'agent |
|---|---|---|
| `/jeu-kit:chef-jeu` | cadre le jeu, puis dirige l'équipe | celui de la conversation |
| `/jeu-kit:game-designer` | règles et équilibre, `GAMEPLAY.md` | opus |
| `/jeu-kit:developpeur` | code du jeu et essais automatiques | sonnet |
| `/jeu-kit:artiste` | modèles 3D, images, menus, sons | opus |
| `/jeu-kit:testeur` | bugs et contrôle général, `AUDIT.md` | opus |
| `/jeu-kit:juriste` | licences, marques, crédits, `CREDITS.md` | sonnet |

**Nouveau jeu** : `/jeu-kit:chef-jeu` suivi de ton idée. **Jeu en cours** : ouvre son dossier et lance `/jeu-kit:chef-jeu`, il reprend où tu en es.

Fonctionne seul. Il utilise en plus, s'ils sont là : l'agent `chercheur` et les hooks d'ia-kit, et les skills `nouveau-jeu`, `visuels-de-jeu` et `jeu-publiable`.

Le bloc « Règles communes » est identique dans les cinq agents : le modifier partout à la fois.
