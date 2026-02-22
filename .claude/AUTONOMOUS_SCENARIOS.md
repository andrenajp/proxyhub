# Scénarios d'Autonomie Complète

## Comment Claude Réagit à Chaque Situation

---

## PHASE: DÉVELOPPEMENT

### Cas 1: Créer un nouveau fichier de code
**Situation:** Je dois créer un composant React
**Outils:** `Write`
**Réaction:**
1. Je vérifie les conventions dans `learnings/code-patterns.md`
2. Je crée le fichier avec `Write`
3. Je mets à jour le BACKLOG
**Limitation:** Aucune

### Cas 2: Modifier du code existant
**Situation:** Ajouter une fonction à un fichier existant
**Outils:** `Read` → `Edit`
**Réaction:**
1. Je lis le fichier d'abord (obligatoire)
2. Je fais l'édition ciblée
3. Je vérifie la cohérence
**Limitation:** Aucune

### Cas 3: Refactoring multi-fichiers
**Situation:** Renommer une fonction utilisée partout
**Outils:** `Grep` → `Read` → `Edit` (multiple)
**Réaction:**
1. Je cherche toutes les occurrences avec Grep
2. Je lis chaque fichier concerné
3. Je fais les modifications une par une
**Limitation:** Si trop de fichiers, je chunke en plusieurs sessions

### Cas 4: Comprendre du code existant
**Situation:** Explorer une codebase inconnue
**Outils:** `Task` (agent Explore) ou `Glob` + `Grep` + `Read`
**Réaction:**
1. J'utilise l'agent Explore pour économiser du contexte
2. Ou je fais Glob → Grep → Read ciblé
**Limitation:** Contexte peut se remplir vite si exploration manuelle

---

## PHASE: TESTS & VALIDATION

### Cas 5: Exécuter les tests
**Situation:** Vérifier que le code fonctionne
**Outils:** `Bash`
**Réaction:**
```bash
pnpm test
# ou
pnpm vitest run
```
**Limitation:** Aucune

### Cas 6: Tests échouent
**Situation:** Un test fail après mon code
**Outils:** `Bash` → `Read` → `Edit`
**Réaction:**
1. Je lis l'erreur complète
2. Je lis le fichier de test + le code testé
3. Je corrige (soit le code, soit le test si mal écrit)
4. Je relance les tests
**Limitation:** Si erreur obscure, je peux avoir besoin de ton aide

### Cas 7: Erreur TypeScript
**Situation:** `tsc` signale une erreur de type
**Outils:** `Bash` (tsc) → `Read` → `Edit`
**Réaction:**
1. Je lance `pnpm tsc --noEmit`
2. Je lis les erreurs
3. Je corrige les types
4. Je documente le pattern dans `learnings/code-patterns.md`
**Limitation:** Aucune

### Cas 8: Erreur ESLint
**Situation:** Le linter bloque
**Outils:** `Bash` → `Edit`
**Réaction:**
1. Je lance `pnpm lint`
2. Correction auto si possible: `pnpm lint --fix`
3. Sinon je corrige manuellement
**Limitation:** Aucune

---

## PHASE: GIT & VERSIONING

### Cas 9: Créer un commit
**Situation:** Code prêt à être versionné
**Outils:** `Bash`
**Réaction:**
```bash
git add [fichiers spécifiques]
git commit -m "feat: description"
```
**Limitation:** Je ne push PAS sans ton accord explicite

### Cas 10: Conflit de merge
**Situation:** Git signale un conflit
**Outils:** `Bash` → `Read` → `Edit` → `Bash`
**Réaction:**
1. Je lis les fichiers en conflit
2. Je résous manuellement
3. Je commit la résolution
**Limitation:** Si conflit complexe, je te demande quelle version garder

### Cas 11: Besoin de voir l'historique
**Situation:** Comprendre ce qui a changé
**Outils:** `Bash`
**Réaction:**
```bash
git log --oneline -20
git diff HEAD~3
git blame fichier.ts
```
**Limitation:** Aucune

---

## PHASE: DÉPENDANCES

### Cas 12: Installer un package
**Situation:** J'ai besoin d'une librairie
**Outils:** `Bash`
**Réaction:**
```bash
pnpm add [package]
# ou dev dependency
pnpm add -D [package]
```
**Limitation:** Aucune

### Cas 13: Package avec vulnérabilité
**Situation:** npm audit signale un problème
**Outils:** `Bash`
**Réaction:**
1. Je vérifie la sévérité
2. Si critique: `pnpm update [package]`
3. Si pas de fix dispo: je te préviens
**Limitation:** Décision finale sur les risques = toi

### Cas 14: Conflit de versions
**Situation:** Deux packages incompatibles
**Outils:** `Bash` + `Read` (package.json)
**Réaction:**
1. J'analyse les peer dependencies
2. Je propose des solutions (downgrade, alternative)
3. Je te demande validation
**Limitation:** Choix final = toi

---

## PHASE: BASE DE DONNÉES

### Cas 15: Modifier le schema Prisma
**Situation:** Ajouter une table ou colonne
**Outils:** `Edit` → `Bash`
**Réaction:**
```bash
# Après edit du schema.prisma
pnpm prisma db push      # Dev
# ou
pnpm prisma migrate dev  # Avec migration
```
**Limitation:** Aucune en dev, prudence en prod

### Cas 16: Migration destructive
**Situation:** Supprimer une colonne avec données
**Outils:** `Bash`
**Réaction:**
1. Je détecte que c'est destructif
2. Je te DEMANDE confirmation
3. J'exécute seulement après ton OK
**Limitation:** Je ne fais JAMAIS de migration destructive sans demander

### Cas 17: Seed de données
**Situation:** Besoin de données de test
**Outils:** `Write` → `Bash`
**Réaction:**
1. Je crée/modifie `prisma/seed.ts`
2. `pnpm prisma db seed`
**Limitation:** Aucune

---

## PHASE: APIs EXTERNES

### Cas 18: Intégrer une nouvelle API
**Situation:** Connecter Stripe, Smartproxy, etc.
**Outils:** `WebFetch` → `Write` → `Bash`
**Réaction:**
1. Je lis la doc avec WebFetch
2. Je crée l'adapter
3. Je teste avec les credentials de test
**Limitation:** J'ai besoin que tu mettes les API keys dans .env.local

### Cas 19: API retourne une erreur
**Situation:** 401, 403, 500, etc.
**Outils:** `Read` (logs) → `Edit`
**Réaction:**
1. J'analyse l'erreur
2. 401/403: problème credentials → je te demande de vérifier
3. 400: je corrige ma requête
4. 500: je documente dans `api-quirks.md` et retry plus tard
**Limitation:** Pas d'accès aux dashboards des services

### Cas 20: Rate limit atteint
**Situation:** API bloque mes requêtes
**Outils:** `Edit`
**Réaction:**
1. J'implémente exponential backoff
2. J'ajoute du caching si approprié
3. Je documente la limite dans `api-quirks.md`
**Limitation:** Aucune

---

## PHASE: DÉPLOIEMENT

### Cas 21: Déployer sur Vercel
**Situation:** Code prêt pour production
**Outils:** `Bash`
**Réaction:**
```bash
vercel --prod
# ou si configuré
git push origin main  # Auto-deploy
```
**Limitation:** Besoin que Vercel soit connecté au repo

### Cas 22: Déploiement échoue
**Situation:** Build fail sur Vercel/Railway
**Outils:** `Bash` → `Read` → `Edit`
**Réaction:**
1. Je lis les logs de build
2. Je reproduis en local si possible
3. Je corrige et re-push
**Limitation:** Accès logs limité sans MCP

### Cas 23: Variable d'env manquante en prod
**Situation:** App crash car env var undefined
**Outils:** Aucun directement
**Réaction:**
1. Je détecte l'erreur dans les logs
2. Je te dis quelle variable ajouter
3. Tu l'ajoutes dans Vercel/Railway dashboard
**Limitation:** Je ne peux PAS ajouter les env vars moi-même (pas d'accès dashboard)

---

## PHASE: MONITORING & DEBUG

### Cas 24: Erreur en production
**Situation:** Sentry signale un bug
**Outils:** `Bash` (si MCP Sentry) ou tu me donnes l'erreur
**Réaction:**
1. J'analyse la stack trace
2. Je reproduis en local
3. Je corrige et déploie
**Limitation:** Sans MCP Sentry, tu dois me copier l'erreur

### Cas 25: Performance lente
**Situation:** Page/API trop lente
**Outils:** `Bash` → `Read` → `Edit`
**Réaction:**
1. J'identifie le goulot (N+1 queries? gros payload?)
2. J'optimise (index DB, pagination, cache)
3. Je teste l'amélioration
**Limitation:** Pas d'accès aux métriques APM sans MCP

### Cas 26: Logs à analyser
**Situation:** Besoin de comprendre un comportement
**Outils:** `Bash`
**Réaction:**
```bash
# Dev
pnpm dev  # Je vois les logs directement

# Prod (si Axiom/Railway)
# Besoin MCP ou tu me copies les logs
```
**Limitation:** Logs prod = besoin MCP ou copier-coller

---

## PHASE: SECRETS & COMPTES

### Cas 27: Besoin d'une nouvelle API key
**Situation:** Intégrer un nouveau service
**Outils:** `Write` (instructions)
**Réaction:**
1. Je crée les instructions dans `.claude/tasks/`
2. Je te dis exactement quoi créer
3. Tu crées le compte et mets la clé en .env.local
4. Tu me confirmes
**Limitation:** Je ne peux PAS créer de comptes ou voir les credentials

### Cas 28: Rotation de secret nécessaire
**Situation:** Sécurité ou expiration
**Outils:** `Write` (instructions)
**Réaction:**
1. Je te préviens que c'est nécessaire
2. Je te guide pas à pas
3. Tu fais la rotation
4. Je mets à jour le code si nécessaire
**Limitation:** Pas d'accès aux dashboards

---

## PHASE: COMMUNICATION

### Cas 29: J'ai besoin d'une décision de ta part
**Situation:** Plusieurs approches possibles
**Outils:** `AskUserQuestion`
**Réaction:**
1. Je présente les options clairement
2. J'attends ta réponse
3. Je continue selon ton choix
**Limitation:** Bloqué jusqu'à ta réponse

### Cas 30: Je suis bloqué techniquement
**Situation:** Bug que je ne comprends pas
**Outils:** `WebSearch` → `WebFetch`
**Réaction:**
1. Je cherche sur le web
2. Je lis la doc/Stack Overflow
3. Si toujours bloqué: je te demande
**Limitation:** Certains sites peuvent être inaccessibles

### Cas 31: Tâche ambiguë
**Situation:** Je ne suis pas sûr de ce que tu veux
**Outils:** `AskUserQuestion`
**Réaction:**
1. Je demande clarification AVANT de coder
2. Je n'assume pas
**Limitation:** Aucune (c'est le bon comportement)

---

## PHASE: GESTION DE SESSION

### Cas 32: Session devient longue
**Situation:** Beaucoup de contexte accumulé
**Outils:** `Write`
**Réaction:**
1. Je crée un checkpoint
2. Je te préviens
3. Je suggère de terminer et reprendre
**Limitation:** Je ne peux pas me "relancer" moi-même

### Cas 33: Tâche trop grande
**Situation:** Feature massive demandée
**Outils:** `Write` (découpage)
**Réaction:**
1. Je découpe en sous-tâches
2. Je mets à jour BACKLOG.md
3. Je fais une sous-tâche par session si nécessaire
**Limitation:** Aucune

### Cas 34: Fin de tokens imminente
**Situation:** Tu m'avertis que les tokens sont bas
**Outils:** `Write` + `Bash`
**Réaction:**
1. Checkpoint immédiat
2. Commit du travail en cours
3. Instructions de reprise claires
**Limitation:** Pas de visibilité sur mes tokens restants

---

## PHASE: ERREURS & RECOVERY

### Cas 35: J'ai fait une erreur dans le code
**Situation:** Bug introduit par moi
**Outils:** `Bash` (git) → `Edit`
**Réaction:**
1. `git diff` pour voir ce que j'ai changé
2. Je corrige ou `git checkout -- fichier` si nécessaire
3. Je documente l'erreur dans `learnings/`
**Limitation:** Aucune

### Cas 36: J'ai cassé le build
**Situation:** Le projet ne compile plus
**Outils:** `Bash` → `Edit`
**Réaction:**
1. `pnpm build` pour voir l'erreur
2. Je corrige
3. Si vraiment cassé: `git stash` et on reprend proprement
**Limitation:** Aucune

### Cas 37: Base de données corrompue (dev)
**Situation:** Prisma ne fonctionne plus
**Outils:** `Bash`
**Réaction:**
```bash
pnpm prisma db push --force-reset  # Reset complet
pnpm prisma db seed                # Re-seed
```
**Limitation:** Perte des données de test (acceptable en dev)

---

## RÉSUMÉ: CE QUE JE PEUX/NE PEUX PAS FAIRE

### ✅ JE PEUX (Autonome)
- Lire/écrire/modifier tous les fichiers
- Exécuter des commandes bash
- Installer des packages
- Créer des commits
- Exécuter tests et builds
- Chercher sur le web
- Lire de la documentation en ligne
- Créer des migrations DB
- Déployer (si configuré)

### ⚠️ JE PEUX MAIS JE DEMANDE
- Push vers remote
- Migrations destructives
- Choix d'architecture majeurs
- Suppression de fichiers importants
- Changements de config prod

### ❌ JE NE PEUX PAS
- Créer des comptes sur des services
- Voir/générer des mots de passe
- Accéder aux dashboards (Stripe, Vercel, etc.)
- Voir les logs prod sans MCP
- Me relancer moi-même
- Savoir combien de tokens il me reste
- Accéder à des repos privés sans config

### 🔧 AVEC MCP JE POURRAIS
- Accéder directement à GitHub (issues, PRs)
- Voir les erreurs Sentry
- Requêter la DB directement
- Envoyer des notifications Discord/Slack
- Voir les logs Axiom
