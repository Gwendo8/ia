#!/usr/bin/env node
// Rappelle à Claude de lire la façon de déployer du projet (hook UserPromptSubmit).
// Quand le message parle de déployer, de mise en prod, de mise en ligne ou de push, il glisse un
// rappel court : regarder .github/workflows/ et la méthode de déploiement notée dans le projet
// avant de donner une commande. Pourquoi : commande manuelle donnée d'après une vieille note alors
// que la prod se déployait par un workflow GitHub (Platine, 2026-12-18).
// Sans mot repéré, il ne fait rien et ne coûte rien. Il ne bloque jamais le message.
import { readFileSync } from 'node:fs'

const MOTS_DE_DEPLOIEMENT = /d[ée]ploi|d[ée]ploy|en prod\b|en ligne|\bpush/i

function main() {
  const { prompt } = JSON.parse(readFileSync(0, 'utf8'))
  if (!prompt || prompt.trimStart().startsWith('/')) return // commande tapée : elle a ses propres consignes
  if (!MOTS_DE_DEPLOIEMENT.test(prompt)) return

  const rappel =
    'Rappel ia-kit : avant de donner une commande de déploiement ou de mise en prod, regarde ' +
    '.github/workflows/ du projet et la façon de déployer notée dans le projet (fiche déploiement, ' +
    'README, notes du serveur à jour). Une vieille commande notée ailleurs reste une piste à vérifier.'
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: rappel } }))
}

try {
  main()
} catch {
  // un hook de rappel ne doit jamais gêner l'envoi du message
}
