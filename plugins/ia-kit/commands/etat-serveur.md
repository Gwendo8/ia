---
description: Bilan de santé du serveur maison (Proxmox et ses VM dev et prod) joignables en SSH, en lecture seule
argument-hint: [hôtes-ssh…]
---

Fais le **bilan de santé** du serveur maison et présente-le en tableau. Arguments : $ARGUMENTS
Tout se fait en français, avec des mots simples (l'utilisateur apprend en même temps).

**Règle absolue : lecture seule.** Tu ne modifies rien, tu ne relances aucun programme, tu ne démarres ni n'arrêtes aucune VM ni aucun conteneur. Si quelque chose ne va pas, tu l'expliques et tu proposes la commande de réparation : c'est l'utilisateur qui décide et qui la lance.

## 1. Trouver les machines

- Lis d'abord le fichier de notes du serveur s'il est indiqué dans le projet ou la mémoire (chez l'utilisatrice : `~/Documents/serveur-maison/NOTES-SERVEUR.md`) : il dit quelles machines existent, ce qui tourne dessus et ce qui est normal.
- Si des arguments sont donnés, ce sont les hôtes SSH à vérifier (`prod`, `dev`…).
- Sinon : `proxmox` (la machine physique), puis `dev` et `prod` (les VM). Si un de ces raccourcis n'existe pas dans `~/.ssh/config`, demande les bons noms au lieu de deviner.

Pour savoir quel bilan lancer : la machine physique est celle où `pveversion` répond (bilan **Proxmox**, étape 2) ; les autres reçoivent le bilan **VM** (étape 3).

Si la connexion échoue, ne réessaie pas en boucle. Dis-le simplement et donne les causes probables, dans l'ordre : le réseau privé (Tailscale) est éteint sur ce poste ; le serveur est éteint ou débranché ; l'hôte n'est pas connu (il manque un bloc `Host` dans `~/.ssh/config`). Les VM passent par Proxmox (`ProxyJump`) : si Proxmox ne répond pas, inutile d'essayer les VM.

## 2. Bilan Proxmox, en une seule connexion

Lance cette commande telle quelle, en remplaçant `HOTE` (une seule connexion, pour aller vite et consommer peu) :

```bash
ssh -o BatchMode=yes -o ConnectTimeout=10 HOTE 'bash -s' <<'BILAN'
echo "## allume_depuis"; uptime -p
echo "## version"; pveversion
echo "## vm"; qm list 2>/dev/null | tail -n +2 | awk '{print $1, $2, $3}'
echo "## conteneurs_lxc"; pct list 2>/dev/null | tail -n +2
echo "## stockages"; pvesm status 2>/dev/null | tail -n +2 | awk '{print $1, $3, $7}'
echo "## services"
for s in pve-cluster pvedaemon pveproxy pvestatd ssh tailscaled; do
  systemctl list-unit-files "$s.service" --no-legend 2>/dev/null | grep -q . && echo "$s $(systemctl is-active "$s")"
done
echo "## en_echec"; systemctl --failed --no-legend | awk '{print $1}'
echo "## disque"; df -h --output=target,size,used,pcent -x tmpfs -x devtmpfs -x efivarfs | tail -n +2
echo "## memoire"; free -h | awk '/^Mem/{print $3" utilisés sur "$2}'
echo "## temperature"; for z in /sys/class/thermal/thermal_zone*/temp; do [ -f "$z" ] && awk '{printf "%.0f\n", $1/1000}' "$z"; done | sort -n | tail -1
echo "## noyau"; echo "en marche $(uname -r), installé $(ls /boot/vmlinuz-* 2>/dev/null | sed 's#.*/vmlinuz-##' | sort -V | tail -1)"
echo "## mises_a_jour_en_attente"; apt list --upgradable 2>/dev/null | grep -c upgradable
echo "## erreurs_24h"; journalctl -p err --since "-24h" --no-pager -q 2>/dev/null | wc -l
exit 0
BILAN
```

- `vm` donne pour chaque VM son numéro, son nom et son état (`running` ou `stopped`) ; une VM que les notes disent en service doit être `running`.
- `stockages` donne le nom, l'état et le pourcentage utilisé de chaque espace de stockage de Proxmox.
- `memoire` : sur Proxmox, la mémoire réservée aux VM compte comme utilisée ; un chiffre haut est normal tant que les VM tournent bien.
- `noyau` : si la version installée est plus récente que celle en marche, un redémarrage est en attente (Proxmox n'écrit pas de fichier pour le signaler).

## 3. Bilan d'une VM, en une seule connexion

```bash
ssh -o BatchMode=yes -o ConnectTimeout=10 HOTE 'bash -s' <<'BILAN'
echo "## allume_depuis"; uptime -p
echo "## services"
for s in ssh docker tailscaled unattended-upgrades; do
  systemctl list-unit-files "$s.service" --no-legend 2>/dev/null | grep -q . && echo "$s $(systemctl is-active "$s")"
done
echo "## services_maison"
for f in /etc/systemd/system/*.service; do
  [ -f "$f" ] && [ ! -L "$f" ] && n=$(basename "$f" .service) && [ "${n#snap.}" = "$n" ] && echo "$n $(systemctl is-active "$n")"
done
echo "## en_echec"; systemctl --failed --no-legend | awk '{print $1}'
echo "## conteneurs"; docker ps -a --format '{{.Names}} | {{.Status}}' 2>/dev/null
echo "## adresses"; docker ps -q 2>/dev/null | xargs -r docker inspect --format '{{range $k, $v := .Config.Labels}}{{$v}} {{end}}' | grep -o 'Host(`[^`]*`)' | sed 's/Host(`//; s/`)//' | sort -u
echo "## disque"; df -h --output=target,size,used,pcent -x tmpfs -x devtmpfs -x efivarfs -x overlay | tail -n +2
echo "## place_docker"; docker system df --format '{{.Type}} {{.Size}} (récupérable {{.Reclaimable}})' 2>/dev/null
echo "## memoire"; free -h | awk '/^Mem/{print $3" utilisés sur "$2}'
echo "## redemarrage_en_attente"; [ -f /var/run/reboot-required ] && echo oui || echo non
echo "## mises_a_jour_en_attente"; apt list --upgradable 2>/dev/null | grep -c upgradable
echo "## erreurs_24h"
for f in /etc/systemd/system/*.service; do
  [ -f "$f" ] && [ ! -L "$f" ] && n=$(basename "$f" .service) && [ "${n#snap.}" = "$n" ] && echo "$n $(journalctl -u "$n" -p err --since "-24h" --no-pager -q 2>/dev/null | wc -l)"
done
exit 0
BILAN
```

- `services_maison` liste les programmes installés à la main (par exemple les runners GitHub `actions.runner.*`, qui font les déploiements), reconnus à leur fichier dans `/etc/systemd/system/`.
- `conteneurs` : un conteneur `Restarting`, ou `Exited` alors que les notes le disent en service, est un problème. Un `Up` récent sur tous les conteneurs d'un projet signale juste un déploiement récent.
- `adresses` : les adresses publiques des applis (règles de Traefik). Vérifie depuis ce poste que chacune répond : `curl -s -o /dev/null -m 10 -w '%{http_code}' https://<adresse>/`, et `https://<adresse>/api/health` quand l'appli a une API.

## 4. Présenter le bilan

Un tableau par machine : **Contrôle | Résultat | Verdict**. Une ligne par contrôle, sans jargon. Laisse de côté ce qui n'existe pas sur la machine.

Repères pour le verdict :

| Contrôle | Bon | À surveiller | Problème |
| --- | --- | --- | --- |
| Services, runners | tous `active` | — | un service `inactive` ou `failed` |
| Programmes en échec | aucun | — | au moins un |
| VM (Proxmox) | celles en service sont `running` | — | une VM attendue est `stopped` |
| Conteneurs (VM) | tous `Up` | — | `Restarting`, ou `Exited` alors qu'attendu |
| Disque, stockages | moins de 70 % | 70 à 85 % | plus de 85 % |
| Place prise par Docker | peu récupérable | plusieurs Go récupérables (souvent le cache de construction : `docker builder prune`) | — |
| Température (Proxmox) | moins de 60 °C | 60 à 75 °C | plus de 75 °C |
| Mises à jour en attente | 0 | quelques-unes | des dizaines depuis longtemps |
| Redémarrage en attente | non | oui | — |
| Erreurs sur 24 h | 0 | quelques-unes | beaucoup, ou un service qui redémarre en boucle |
| Adresses publiques | répondent (200 à 399) | — | ne répondent pas |

Ensuite, en deux ou trois phrases : ce qui va bien, et ce qui mérite attention. Pour chaque problème, explique-le simplement et donne **la** commande à lancer pour regarder de plus près ou réparer (par exemple `ssh prod "cd /opt/<projet> && docker compose logs --tail 50 api"`, `ssh proxmox "qm start <numéro>"`), sans la lancer.

Si tout va bien, dis-le en une phrase : pas de remplissage.
