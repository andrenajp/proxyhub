# Optimisation des Tokens

**Agent:** ECONOMIST
**Objectif:** Maximiser le travail accompli par token dépensé

---

## Coût Estimé par Action

| Action | Tokens Input | Tokens Output | Total | Notes |
|--------|--------------|---------------|-------|-------|
| Lire fichier 100 lignes | ~500 | ~50 | ~550 | Proportionnel taille |
| Lire fichier 500 lignes | ~2500 | ~50 | ~2550 | Préférer chunks |
| Grep search | ~200 | ~300 | ~500 | Efficient |
| Write fichier | ~100 | ~500 | ~600 | Dépend taille |
| Edit fichier | ~300 | ~200 | ~500 | Préférer à Write |
| Réponse simple | ~100 | ~200 | ~300 | |
| Explication détaillée | ~100 | ~1000 | ~1100 | Si nécessaire |
| Agent Task spawn | ~500 | ~500 | ~1000 | Contexte transféré |

---

## Stratégies d'Économie

### 1. Lecture Intelligente

**Mauvais:**
```
Lis src/server/auth.ts
Lis src/server/user.ts
Lis src/server/billing.ts
```

**Bon:**
```
Utilise grep pour trouver les fonctions d'auth, puis lis seulement les sections pertinentes
```

### 2. Chunking Proactif

**Mauvais:** Lire un fichier de 1000 lignes en entier

**Bon:**
```
Lis src/bigfile.ts lignes 1-100 (header + imports)
Lis src/bigfile.ts lignes 200-300 (fonction qui m'intéresse)
```

### 3. Context Minimal pour Agents

**Mauvais:**
```
Agent, voici tout le contexte du projet... (500 tokens)
```

**Bon:**
```
Agent, lis .claude/handoffs/task-x.md et exécute
```

### 4. Templates Réutilisables

Stocker dans `.claude/templates/`:
- Composant React standard
- Route API tRPC
- Test unitaire pattern
- Migration Prisma

Référencer plutôt que régénérer.

### 5. Résumés vs Dumps

**Mauvais:**
```
Voici le contenu de tous les fichiers modifiés:
[1000 lignes de code]
```

**Bon:**
```
Fichiers modifiés:
- auth.ts: ajouté fonction validateToken (L.45-60)
- user.ts: modifié createUser pour hasher password (L.23)
```

---

## Patterns Anti-Économiques

| Pattern | Problème | Solution |
|---------|----------|----------|
| Relire fichier déjà lu | Tokens gaspillés | Mémoriser structure |
| Tout expliquer à chaque fois | Répétition | Référencer docs |
| Générer code non demandé | Over-engineering | Strict minimum |
| Exploration sans but | Tokens brûlés | Définir objectif précis |
| Retry aveugle sur erreur | Gaspillage | Analyser d'abord |

---

## Métriques à Tracker

### Par Session
- Tokens utilisés (estimé)
- Tâches complétées
- Ratio tokens/tâche
- Fichiers lus vs utilisés

### Trends
- Est-ce que le ratio s'améliore?
- Quelles tâches sont token-heavy?
- Où peut-on optimiser?

---

## Techniques Avancées

### 1. Pré-indexation

Créer `.claude/index/` avec:
```
files-by-type.md      # Liste fichiers par type
functions-index.md    # Index des fonctions principales
components-map.md     # Carte des composants
```

Je consulte l'index avant de lire les fichiers.

### 2. Contexte Compressé

Au lieu de passer tout le contexte:
```markdown
## Projet: ProxyHub (SaaS proxy)
## Stack: Next.js/TS/Prisma/Stripe
## Tâche actuelle: [X]
## Fichiers touchés: [liste]
```

### 3. Batch Operations

Grouper les opérations similaires:
```
Plutôt que 5 edits séparés sur 5 fichiers,
préparer tous les changements et les appliquer ensemble
```

### 4. Exit Early

Si une tâche semble mal définie:
- Demander clarification immédiatement
- Ne pas explorer "au cas où"
- Coût clarification << coût mauvaise direction

---

## Budget Recommandé

| Phase | Tokens Estimés | Notes |
|-------|----------------|-------|
| Setup initial | 50k | Exploration + config |
| Feature moyenne | 20k | Code + tests |
| Bug fix simple | 5k | Ciblé |
| Refactoring | 30k | Beaucoup de lecture |
| Review | 10k | Lecture + suggestions |

**Recommandation:** Prévoir ~500k tokens pour MVP complet
