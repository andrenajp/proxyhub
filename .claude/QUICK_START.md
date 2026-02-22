# Quick Start - Comment me Relancer

## Relance Standard (Nouvelle Session)

Copie-colle ce message pour démarrer une nouvelle session:

```
Lis CLAUDE.md puis .claude/PROJECT.md et .claude/BACKLOG.md.
Résume l'état actuel et propose la prochaine action.
```

---

## Relance Après Interruption

Si la session précédente a été coupée:

```
Session précédente interrompue.
Vérifie:
1. git status (changements non commités?)
2. .claude/BACKLOG.md (tâche [>] en cours?)
3. .claude/sessions/ (dernier checkpoint?)

Reprends là où on s'est arrêté.
```

---

## Relance Spécifique

### Continuer une Feature
```
Continue la feature [NOM].
État: .claude/tasks/[NOM].md
```

### Debug un Problème
```
Problème: [DESCRIPTION]
Logs: [si disponibles]
Dernier changement: [commit ou fichier]

Diagnostique et propose solution.
```

### Review de Code
```
Active l'agent REVIEWER.
Revois les changements depuis le dernier review.
Focus: [sécurité/performance/qualité]
```

### Anticipation
```
Active l'agent ANTICIPATOR.
Analyse le projet actuel et identifie:
- Risques non mitigés
- Dépendances manquantes
- Optimisations possibles
```

---

## Commandes Rapides

| Objectif | Message |
|----------|---------|
| État du projet | `Lis .claude/PROJECT.md et résume` |
| Prochaine tâche | `Quelle est la prochaine tâche du BACKLOG?` |
| Créer checkpoint | `Crée un checkpoint de session maintenant` |
| Health check | `Vérifie la santé du projet (tests, types, lint)` |

---

## Si Tu Atteins ta Limite de Tokens

1. Je vais te prévenir quand je détecte une session longue
2. Je créerai automatiquement un checkpoint
3. Tu recevras un message du type:

```
⚠️ Session longue détectée.
Checkpoint créé: .claude/sessions/[DATE].md

Pour reprendre plus tard:
"Continue depuis le checkpoint .claude/sessions/[DATE].md"
```

---

## Récupération d'Urgence

Si tout semble perdu:

```bash
# Terminal - voir dernières modifications
git log --oneline -20
git diff HEAD~5

# Voir état du backlog
cat .claude/BACKLOG.md | grep -E "^\- \[.\]"

# Derniers checkpoints
ls -lt .claude/sessions/

# Dernières décisions
ls -lt .claude/decisions/
```

Puis nouvelle session:
```
Projet en état incertain.
Diagnostic complet demandé:
1. Vérifie git status
2. Vérifie tests passent
3. Vérifie types (tsc)
4. Rapport sur l'état réel du projet
```

---

## Fréquence Recommandée des Checkpoints

| Situation | Fréquence |
|-----------|-----------|
| Session normale | Toutes les 30-40 messages |
| Feature complexe | Après chaque étape majeure |
| Debug difficile | Après chaque hypothèse testée |
| Fin de session | Toujours |

---

## Tips pour Sessions Longues

1. **Divise les tâches:** Une grosse feature = plusieurs sessions courtes
2. **Commit souvent:** Chaque commit = point de récupération
3. **Documente en live:** Mets à jour BACKLOG.md pendant le travail
4. **Utilise les agents:** Ils ont leur propre contexte (économie)
5. **Demande résumés:** "Résume ce qu'on a fait" avant de continuer
