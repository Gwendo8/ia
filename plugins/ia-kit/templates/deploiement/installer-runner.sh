# Installe __NOM_PROJET__ dans une VM : code, dossiers, puis robot GitHub (runner) qui fera les déploiements.
# À lancer en root sur la VM. Arguments : NOM ETIQUETTE [HOTE]
#   NOM : nom du runner sur GitHub (ex. vm-dev-__NOM_PROJET__) ; ETIQUETTE : dev ou prod ;
#   HOTE : adresse du site, seulement en dev (la prod prend l'adresse par défaut de compose.yaml).
# Premier passage sans jeton : prépare le code et les dossiers, puis s'arrête tant que /srv/__NOM_PROJET__/.env manque.
# Second passage : echo "<JETON>" | bash installer-runner.sh NOM ETIQUETTE [HOTE]
# (jeton d'inscription : GitHub, Settings > Actions > Runners > New self-hosted runner, Linux x64, valable 1 h).
set -e
NOM=$1; ETIQ=$2; HOTE=$3
[ -n "$NOM" ] && [ -n "$ETIQ" ] || { echo "Usage : bash installer-runner.sh NOM ETIQUETTE [HOTE]"; exit 1; }
# Version du runner et son empreinte (https://github.com/actions/runner/releases) : vérifiée avant installation
V=2.338.2; SHA=baebf204307bac6193480852732f0aba2ae97b6c5597c244f4d5558390147c40

# 1. Code, au compte « github » qui fait tourner le runner.
#    Dépôt public : https suffit. Dépôt privé : il faut une clé de déploiement en lecture seule (voir les notes du serveur).
[ -d /opt/__NOM_PROJET__/.git ] || { install -d -o github -g github /opt/__NOM_PROJET__; runuser -u github -- git clone -q https://github.com/__DEPOT__.git /opt/__NOM_PROJET__; }
[ -z "$HOTE" ] || echo "APP_HOST=$HOTE" | runuser -u github -- tee /opt/__NOM_PROJET__/.env >/dev/null

# 2. Dossier des réglages (lisible par root et le groupe github seulement)
install -d -m 750 -o root -g github /srv/__NOM_PROJET__
# Fichiers envoyés par les utilisateurs, si compose.yaml les branche (compte 1000 = « node » de l'image) :
# install -d -o 1000 -g 1000 /srv/__NOM_PROJET__/uploads
if [ ! -f /srv/__NOM_PROJET__/.env ]; then
  echo "Code et dossiers prêts. Écris /srv/__NOM_PROJET__/.env, puis relance ce script avec le jeton."; exit 0
fi
chgrp github /srv/__NOM_PROJET__/.env && chmod 640 /srv/__NOM_PROJET__/.env

# 3. Le runner, dans un dossier à lui (un runner ne sert qu'un dépôt : un dossier par projet)
read -r JETON
cd /home/github && mkdir -p actions-runner-__NOM_PROJET__ && cd actions-runner-__NOM_PROJET__
if [ ! -f config.sh ]; then
  curl -fsSL -o runner.tar.gz https://github.com/actions/runner/releases/download/v$V/actions-runner-linux-x64-$V.tar.gz
  echo "$SHA  runner.tar.gz" | sha256sum -c - >/dev/null
  tar xzf runner.tar.gz && rm runner.tar.gz
fi
chown -R github:github /home/github/actions-runner-__NOM_PROJET__
runuser -u github -- ./config.sh --unattended --url https://github.com/__DEPOT__ --token "$JETON" --name "$NOM" --labels "$ETIQ" --work _work >/dev/null
./svc.sh install github >/dev/null && ./svc.sh start >/dev/null
sleep 3; ./svc.sh status | grep -E "Active:" | sed 's/^ *//'
runuser -u github -- git -C /opt/__NOM_PROJET__ fetch -q && echo "git par le compte github : ok"
