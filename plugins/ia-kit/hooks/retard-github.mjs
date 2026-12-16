#!/usr/bin/env node
// Prévient Claude quand le projet local est en retard sur GitHub (hook UserPromptSubmit).
// À chaque message, il compare la branche locale à sa branche suivie sur GitHub (son « upstream »).
// Il demande à GitHub ce qui a changé (git fetch, qui ne touche à rien en local) au premier message
// de chaque conversation, puis au plus une fois toutes les 10 minutes par dépôt ; entre deux, il compare
// avec ce que le dernier fetch a rapporté, donc l'alerte revient à chaque message tant que le retard
// n'est pas récupéré. Le premier message d'une conversation interroge toujours GitHub, car changer
// d'ordinateur, c'est le moment où le retard arrive le plus souvent.
// Trois cas, seulement quand GitHub a des commits que le local n'a pas :
// - local propre et sans commit à pousser → Claude le dit, fait git pull --ff-only, puis la demande ;
// - local avec des commits pas encore poussés (les deux ont divergé) → Claude explique et demande ;
// - fichiers modifiés pas commités → Claude explique et demande.
// Synchro, en avance, sans dépôt git, sans upstream ou sans réseau : il se tait. Il ne bloque jamais le message.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const MINUTES_ENTRE_DEUX_FETCH = 10
const FICHIER_DERNIER_FETCH = 'ia-kit-dernier-fetch' // rangé dans .git/, donc jamais commité ; contient la conversation du dernier fetch

function git(cwd, args, timeout = 5000) {
  return execFileSync('git', args, {
    cwd,
    timeout,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, // jamais de demande de mot de passe qui bloquerait
  }).trim()
}

function fetchSiBesoin(cwd, conversation) {
  const fichier = join(resolve(cwd, git(cwd, ['rev-parse', '--git-dir'])), FICHIER_DERNIER_FETCH)
  try {
    const recent = Date.now() - statSync(fichier).mtimeMs < MINUTES_ENTRE_DEUX_FETCH * 60 * 1000
    if (recent && readFileSync(fichier, 'utf8') === conversation) return
  } catch {
    // premier passage dans ce dépôt
  }
  writeFileSync(fichier, conversation) // noté avant le fetch : sans réseau, on ne réessaie pas à chaque message
  try {
    git(cwd, ['fetch', '--quiet'], 8000)
  } catch {
    // pas de réseau ou pas d'accès : on compare avec le dernier fetch réussi
  }
}

function main() {
  const { cwd, session_id: conversation = '' } = JSON.parse(readFileSync(0, 'utf8'))
  if (!cwd || git(cwd, ['rev-parse', '--is-inside-work-tree']) !== 'true') return
  const suivie = git(cwd, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']) // lève une erreur sans upstream

  fetchSiBesoin(cwd, conversation)
  const [enAvance, enRetard] = git(cwd, ['rev-list', '--left-right', '--count', 'HEAD...@{u}']).split(/\s+/).map(Number)
  if (!(enRetard > 0)) return

  const modifies = git(cwd, ['status', '--porcelain', '--untracked-files=no']) !== ''
  const etat = `Rappel ia-kit : ce projet a ${enRetard} commit(s) de retard sur GitHub (${suivie}).`
  let consigne
  if (enAvance > 0) {
    consigne =
      ` Il a aussi ${enAvance} commit(s) local(aux) pas encore poussé(s) : les deux versions ont divergé.` +
      " Avant de faire quoi que ce soit, explique-le à l'utilisatrice en mots simples, ne récupère rien" +
      ' et demande-lui comment elle veut procéder.'
  } else if (modifies) {
    consigne =
      ' Il y a aussi des fichiers modifiés pas encore commités.' +
      " Avant de faire quoi que ce soit, explique-le à l'utilisatrice en mots simples, ne récupère rien" +
      ' et demande-lui comment elle veut procéder.'
  } else {
    consigne =
      " Avant de faire quoi que ce soit, dis-le à l'utilisatrice en une phrase, lance `git pull --ff-only`," +
      " dis-lui en une phrase ce qui est arrivé, puis fais sa demande. Si le pull échoue, arrête-toi, explique et demande-lui."
  }
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: etat + consigne } })
  )
}

try {
  main()
} catch {
  // pas un dépôt git, pas d'upstream, git absent… : un hook ne doit jamais gêner l'envoi du message
}
