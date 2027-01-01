# jeu-kit

Une équipe d'agents pour créer des jeux vidéo, sur le modèle d'ia-kit.

## Installer

**Pour les jeux, installe les deux plugins** : jeu-kit marche seul, mais sans ia-kit il perd le chercheur et les hooks (détail dans « Ce que jeu-kit utilise en plus »). Dans un terminal :

```bash
claude plugin marketplace add Gwendo8/ia
claude plugin install ia-kit@gwendo8
claude plugin install jeu-kit@gwendo8
```

## Contenu

Chaque agent a une commande du même nom : les deux suivent le même texte, seule la façon de travailler change (voir « Commande ou agent ? » sous le tableau).

| Élément | Type | À quoi ça sert |
| --- | --- | --- |
| `/chef-jeu` | commande | Chef de projet : cadre un nouveau jeu ou reprend un jeu en cours, puis dirige les agents spécialistes. Fait les commits, jamais les agents. C'est la seule commande sans agent. |
| `/game-designer` | commande | Lance le game designer directement dans la conversation. |
| `/developpeur` | commande | Lance le développeur directement dans la conversation. |
| `/artiste` | commande | Lance l'artiste directement dans la conversation. |
| `/testeur` | commande | Lance le testeur directement dans la conversation. |
| `/juriste` | commande | Lance le contrôle des droits directement dans la conversation. |
| `game-designer` | agent | Définit avec toi les règles, l'équilibre et ce qui rend le jeu amusant. Écrit `GAMEPLAY.md`. Tourne sur Opus. |
| `developpeur` | agent | Code le jeu (Godot par défaut), branche les modèles et les sons, écrit un essai automatique par fonctionnalité. Tourne sur Sonnet. |
| `artiste` | agent | Crée les modèles 3D, images, menus et sons, à part : un premier modèle, puis des variantes à choisir. Écrit `STYLE.md`. Tourne sur Opus. |
| `testeur` | agent | Cherche les bugs, vérifie chaque problème et écrit `AUDIT.md`. Ne corrige pas. Tourne sur Opus. |
| `juriste` | agent | Contrôle les licences, les marques et les crédits. Tient `CREDITS.md` à jour. Tourne sur Sonnet. |

**Commande ou agent ?** La commande (`/jeu-kit:artiste`) fait travailler la conversation en cours, en dialogue direct avec toi. L'agent (`artiste`) est appelé par `/jeu-kit:chef-jeu`, travaille dans son coin, puis lui rend compte. C'est le même fichier d'instructions dans les deux cas.

**Quel modèle ?** Le modèle indiqué est celui de l'agent. Une commande garde le modèle de ta conversation.

**Nouveau jeu** : `/jeu-kit:chef-jeu` suivi de ton idée. **Jeu en cours** : ouvre son dossier et lance `/jeu-kit:chef-jeu`, il reprend où tu en es.

Le bloc « Règles communes » est identique dans les cinq agents : le modifier partout à la fois.

## Les outils de l'équipe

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

## Ce que jeu-kit utilise en plus

**ia-kit est recommandé** : jeu-kit marche seul, mais il n'est complet qu'avec ia-kit installé à côté. Les trois skills du compte Claude sont facultatifs.

- **D'ia-kit, l'agent `chercheur`** : il fait les recherches larges, sur Haiku, pour économiser le quota.
- **D'ia-kit, les hooks** : ils tournent aussi pendant un jeu. Par exemple, `surveillance-contexte` prévient `developpeur`, `artiste` et `testeur` quand leur contexte devient trop lourd, `meme-modele` te demande confirmation avant un agent qui tourne sur le modèle de la conversation, et `projet-sync` tient `PROJET.md` à jour si le jeu a ce fichier.
- **De ton compte Claude, trois skills** : `nouveau-jeu` (questions de départ, pour `chef-jeu`), `visuels-de-jeu` (méthode des visuels, pour `artiste`) et `jeu-publiable` (liste des contrôles, pour `juriste`).
