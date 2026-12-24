# PROJET.md et les fiches de fonctionnalités

`PROJET.md` est le sommaire du projet : il est relu à chaque reprise, donc il reste court. Le détail de chaque fonctionnalité vit dans sa fiche, `fonctionnalites/<nom>.md` (à côté de `PROJET.md`), lue seulement quand on travaille sur cette fonctionnalité. Pourquoi : sur Platine, la partie « Fonctionnalités » faisait 92 000 caractères, dont 70 000 de détails relus à chaque reprise sans servir à la tâche (2026-12-17).

Version courte de cette règle, à modifier en même temps : règle commune 3 des agents (`agents/*.md`) et `CONSIGNE` de `templates/commun/.husky/projet-sync.sh`.

## PROJET.md (le sommaire)

- **Fonctionnalités** : une entrée de 4 lignes au plus par fonctionnalité.

  ```markdown
  ### Planning de la semaine
  Statut : faite (en une phrase : à faire / en cours / faite, et ce qui reste)
  Fichiers : `client/src/pages/planning/`, `client/src/components/planning/`, `server/src/services/planning.service.js`
  Fiche : [fonctionnalites/planning.md](fonctionnalites/planning.md)
  ```

  « Fichiers » donne les dossiers et fichiers principaux, ceux qu'on ouvre en premier ; la liste complète est dans la fiche.
- **Décisions** et **Pièges** : seulement ceux qui valent pour tout le projet (stack, conventions, règles communes à plusieurs fonctionnalités).
- **Journal** : les 10 dernières étapes importantes, une ligne datée chacune, en une phrase (ce qui a été fait ; la raison d'un choix va dans les décisions). Au-delà de 10 lignes, déplace les plus anciennes à la fin de `JOURNAL.md` (créé au besoin), qui ne se lit pas à la reprise : on y cherche seulement une étape ancienne.
- La dernière ligne (`ia-kit:synchro`) appartient aux hooks : ne la touche jamais.

## La fiche (fonctionnalites/<nom>.md)

- Contenu : tous les fichiers de la fonctionnalité (front, back, base, tests), son fonctionnement, ses décisions et ses pièges propres, ses écarts avec les maquettes.
- **Elle décrit l'état actuel, pas l'historique** : quand quelque chose change, réécris la phrase concernée au lieu d'en ajouter une datée. Retire ce qui n'est plus vrai, et un piège réglé pour de bon (cause supprimée, ou protégé par un test). L'historique reste dans git.
- **Un piège attaché à une ligne de code précise va en commentaire à cet endroit**, et la fiche ne le répète pas. Ex. : « dates en heure locale, jamais en UTC » dans `utils/planning.js`. Celui qui modifie ce code le voit au bon moment, sans rien lire de plus.
- Nom du fichier : court, en minuscules, avec des tirets (`playlists-platine.md`).

## Qui écrit quoi

- **Fonctionnalité existante** : le détail va dans sa fiche ; le sommaire change seulement si le statut ou les fichiers principaux changent.
- **Nouvelle fonctionnalité** : crée sa fiche, puis son entrée dans le sommaire avec le lien.
- **`CAHIER-DES-CHARGES.md`** (le besoin) : dès qu'un travail ajoute, retire ou change une fonctionnalité, un droit ou une règle du besoin, réécris la partie concernée pour qu'elle décrive l'état actuel (pas de ligne datée ajoutée à la fin). Les détails techniques restent dans la fiche. Pourquoi : sur Platine, le cahier des charges n'avait suivi ni l'import de playlist ni les Playlists Platine, et parlait encore de Jamendo, retiré un mois et demi plus tôt (2026-12-24).
- **Les `README.md` de `client/` et `server/`** gardent seulement les conventions communes à tout le code (lancer, scripts, organisation des dossiers, règles) : le fonctionnement d'une fonctionnalité, ses composants et ses pièges vont dans sa fiche. Pourquoi : sur Platine, le README du client avait grossi d'une partie par fonctionnalité, en double avec les fiches (2026-12-20).
- Relis le fichier juste avant d'écrire et touche seulement à ce qui concerne ton travail.
- Une raison inconnue s'écrit « ❓ à demander » : elle sera demandée à l'utilisateur.
- En dépôts séparés, chaque dépôt a son `PROJET.md` et son dossier `fonctionnalites/`, chacun pour sa partie.
