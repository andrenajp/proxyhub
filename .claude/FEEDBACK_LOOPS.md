# Boucles de Rétroaction

## Principe
Chaque action produit du feedback qui améliore les actions suivantes.
Le système apprend et s'améliore à chaque itération.

---

## Loop 1: Code Quality Feedback

```
Code écrit → Linter/TypeScript → Erreurs détectées → Correction auto
     ↑                                                      ↓
     └──────────────── Pattern appris ←────────────────────┘
```

**Implémentation:**
- ESLint strict + Prettier
- `tsc --noEmit` avant chaque commit
- Erreurs documentées dans `.claude/learnings/code-patterns.md`

---

## Loop 2: Test Feedback

```
Feature dev → Tests écrits → Exécution → Résultats
     ↑                                       ↓
     └────── Ajustement si échec ←──────────┘
```

**Implémentation:**
- Vitest pour tests unitaires
- Playwright pour E2E
- Rapport de couverture obligatoire

---

## Loop 3: Integration Feedback

```
API tierce appelée → Réponse → Succès/Échec
        ↑                           ↓
        └── Retry/Fallback/Log ←───┘
```

**Implémentation:**
- Chaque adapter logge les erreurs
- Fallback automatique sur provider secondaire
- Métriques stockées pour optimisation

---

## Loop 4: User Feedback

```
Feature livrée → Usage réel → Analytics/Retours
       ↑                              ↓
       └──── Amélioration ←──────────┘
```

**Implémentation:**
- Posthog pour analytics
- Formulaire feedback intégré
- Review hebdo des patterns d'usage

---

## Loop 5: Architecture Feedback

```
Décision prise → Implémentation → Résultat
       ↑                              ↓
       └──── ADR mis à jour ←────────┘
```

**Implémentation:**
- Chaque décision = un fichier ADR
- Post-mortem si problème
- Lessons learned documentées

---

## Fichiers de Mémoire

### `.claude/learnings/`
```
code-patterns.md      # Patterns qui marchent/ne marchent pas
api-quirks.md         # Particularités des APIs tierces
user-preferences.md   # Ce que l'utilisateur préfère
performance.md        # Optimisations découvertes
bugs-fixed.md         # Bugs récurrents et solutions
```

### `.claude/decisions/`
```
ADR-001-stack.md
ADR-002-auth.md
ADR-003-billing.md
...
```

### `.claude/bugs/`
```
BUG-001-stripe-webhook.md
BUG-002-provider-timeout.md
...
```

---

## Triggers Automatiques

| Événement | Action |
|-----------|--------|
| Erreur TypeScript | Documenter pattern dans learnings |
| Test échoue | Analyser root cause avant fix |
| API error 5xx | Logger dans api-quirks.md |
| Feature complétée | Mettre à jour PROJECT.md |
| Bug résolu | Ajouter dans bugs-fixed.md |

---

## Métriques de Progression

Je maintiens dans `.claude/metrics.md`:
- Lignes de code produites
- Tests coverage %
- Bugs ouverts vs résolus
- Temps moyen par feature type
- Taux de succès premier essai
