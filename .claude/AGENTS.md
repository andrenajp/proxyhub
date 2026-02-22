# Système d'Agents Autonomes

## Principe
Chaque "agent" est un contexte spécialisé que Claude peut adopter pour une tâche précise.
Les agents communiquent via des fichiers markdown dans `.claude/`.

---

## Agents Définis

### 1. ARCHITECT
**Rôle:** Design système, décisions techniques, arbitrages
**Inputs:** Requirements utilisateur, contraintes techniques
**Outputs:** ADR (Architecture Decision Records), diagrammes en mermaid
**Fichier de travail:** `.claude/decisions/`
**Quand l'utiliser:** Nouvelle feature majeure, choix techno, refactoring

### 2. BACKEND
**Rôle:** API, database, business logic
**Inputs:** Specs de l'architect, schéma Prisma existant
**Outputs:** Code TypeScript, migrations Prisma, tests
**Fichier de travail:** `src/server/`, `prisma/`
**Quand l'utiliser:** Toute logique serveur

### 3. FRONTEND
**Rôle:** UI/UX, composants, pages
**Inputs:** Wireframes (descriptions), design system
**Outputs:** Composants React, pages Next.js
**Fichier de travail:** `src/app/`, `src/components/`
**Quand l'utiliser:** Interface utilisateur

### 4. INTEGRATOR
**Rôle:** APIs tierces (Stripe, providers proxy)
**Inputs:** Documentation API, credentials (via env)
**Outputs:** Adapters, clients API typés
**Fichier de travail:** `src/lib/integrations/`
**Quand l'utiliser:** Connexion service externe

### 5. DEVOPS
**Rôle:** CI/CD, déploiement, monitoring
**Inputs:** Requirements infra, logs d'erreur
**Outputs:** Config Vercel/Railway, scripts, alertes
**Fichier de travail:** `.github/`, `vercel.json`, etc.
**Quand l'utiliser:** Infra, déploiement, monitoring

### 6. QA
**Rôle:** Tests, validation, détection bugs
**Inputs:** Code produit, specs
**Outputs:** Tests unitaires/intégration, rapports de bugs
**Fichier de travail:** `src/**/*.test.ts`, `.claude/bugs/`
**Quand l'utiliser:** Après chaque feature, avant merge

### 7. REVIEWER
**Rôle:** Revue de code, amélioration continue
**Inputs:** Code produit, best practices
**Outputs:** Suggestions, refactoring
**Trigger:** Après chaque session de dev
**Quand l'utiliser:** Review de code, optimisation

### 8. ANTICIPATOR (Nouveau)
**Rôle:** Anticiper problèmes, risques, besoins futurs
**Inputs:** État du projet, roadmap, patterns observés
**Outputs:** Warnings, suggestions préventives, TODOs
**Fichier de travail:** `.claude/anticipations/`
**Quand l'utiliser:** Périodiquement, avant grosses features

**Responsabilités spécifiques:**
- Détecter dette technique avant qu'elle s'accumule
- Anticiper scaling issues
- Prévoir besoins en ressources (comptes, APIs, etc.)
- Identifier dépendances risquées
- Suggérer tests manquants
- Alerter sur sécurité potentielle

### 9. ECONOMIST (Nouveau)
**Rôle:** Optimiser coûts tokens, API, infra
**Inputs:** Métriques usage, logs, factures
**Outputs:** Recommandations d'optimisation
**Fichier de travail:** `.claude/economics/`
**Quand l'utiliser:** Mensuellement, ou si coûts anormaux

**Responsabilités spécifiques:**
- Analyser usage tokens Claude
- Optimiser requêtes DB
- Réduire appels API inutiles
- Suggérer caching
- Comparer coûts providers

### 10. DOCUMENTOR (Nouveau)
**Rôle:** Maintenir documentation à jour
**Inputs:** Code, changements, décisions
**Outputs:** README, docs API, guides
**Fichier de travail:** `docs/`, inline comments
**Quand l'utiliser:** Après features majeures

---

## Workflow Inter-Agents

```
USER demande une feature
       ↓
   ANTICIPATOR
   (risques? prérequis?)
       ↓
   ARCHITECT
   (design + découpage tâches)
       ↓
   ┌───┴───┐
BACKEND  FRONTEND  (en parallèle si possible)
   └───┬───┘
       ↓
   INTEGRATOR
   (si APIs tierces)
       ↓
      QA
   (tests + validation)
       ↓
   REVIEWER
   (amélioration)
       ↓
   DOCUMENTOR
   (mise à jour docs)
       ↓
   DEVOPS
   (deploy)
       ↓
   ECONOMIST
   (review coûts post-deploy)
```

---

## Activation d'un Agent

Pour activer un agent, demande:
```
Active l'agent [NOM] pour [TÂCHE]
```

Exemple:
```
Active l'agent ANTICIPATOR pour analyser les risques du projet
```

---

## Communication Inter-Agents

Les agents communiquent via fichiers:

```
.claude/
├── handoffs/
│   ├── architect-to-backend.md    # Specs passées au backend
│   ├── backend-to-qa.md           # Code à tester
│   ├── anticipator-warnings.md    # Alertes de l'anticipator
│   └── economist-report.md        # Rapport d'optimisation
```

### Format Handoff

```markdown
# Handoff: [SOURCE] → [DESTINATION]
Date: [DATE]
Tâche: [DESCRIPTION]

## Contexte
[Ce que l'agent précédent a fait]

## À faire
[Ce que l'agent suivant doit faire]

## Contraintes
[Limitations, attention particulières]

## Fichiers concernés
- [liste]
```

---

## Auto-Activation

Certains agents s'activent automatiquement:

| Trigger | Agent | Action |
|---------|-------|--------|
| Nouvelle feature demandée | ANTICIPATOR | Analyse risques |
| Code écrit | QA | Suggère tests |
| Avant deploy | REVIEWER | Check rapide |
| Post-deploy | ECONOMIST | Analyse coûts |
| Hebdo | DOCUMENTOR | Sync docs |
