# Continuité & Résilience

## Problème 1: Limite de Tokens / Fin de Session

### Détection Préventive
Quand je détecte que la conversation devient longue, je dois:
1. Sauvegarder l'état actuel dans `.claude/sessions/`
2. Créer un checkpoint avec contexte minimal de reprise
3. T'avertir avant d'être coupé

### Format de Checkpoint

```markdown
# Checkpoint Session [DATE-HEURE]

## Tâche en cours
[Description précise]

## État actuel
- Fichiers modifiés: [liste]
- Étape actuelle: [X/Y]
- Prochaine action: [action]

## Pour reprendre
Copie-colle ce message pour relancer:
"""
Continue la tâche du checkpoint .claude/sessions/[FICHIER].md
"""

## Contexte minimal
[Résumé de 200 mots max des décisions clés]
```

### Script de Relance Automatique

Crée ce fichier pour relancer facilement:

```bash
# resume.sh
#!/bin/bash
LAST_SESSION=$(ls -t .claude/sessions/*.md | head -1)
echo "Dernier checkpoint: $LAST_SESSION"
echo ""
cat "$LAST_SESSION"
echo ""
echo "---"
echo "Copie le contenu ci-dessus et colle-le dans une nouvelle session Claude"
```

---

## Problème 2: Taille du Contexte

### Stratégies de Compression

| Situation | Action |
|-----------|--------|
| > 50 messages | Créer résumé dans `.claude/sessions/summary-[date].md` |
| Fichier > 500 lignes | Lire par chunks, documenter structure |
| Exploration codebase | Utiliser agents spécialisés (contexte séparé) |
| Debug long | Isoler dans sous-tâche avec agent |

### Chunking des Tâches

Chaque tâche complexe est découpée en sous-tâches autonomes:
```
TÂCHE: Implémenter auth
  └── SOUS-TÂCHE 1: Schema Prisma (autonome)
  └── SOUS-TÂCHE 2: NextAuth config (autonome)
  └── SOUS-TÂCHE 3: Pages login/register (autonome)
  └── SOUS-TÂCHE 4: Tests (autonome)
```

Chaque sous-tâche peut être faite dans une session séparée.

### Fichiers de Contexte Minimal

Pour chaque composant majeur, un fichier `.context.md`:
```
src/server/auth/
  ├── .context.md      # Résumé: "Auth NextAuth, credentials + Google"
  ├── config.ts
  └── handlers.ts
```

---

## Problème 3: Économie de Tokens

### Règles d'Économie

1. **Lire smart, pas tout**
   - Utiliser `grep` avant `read` pour cibler
   - Lire par sections (offset/limit)
   - Cacher les résultats fréquents

2. **Réponses concises**
   - Pas de répétition du code lu
   - Références par ligne number
   - Diff plutôt que fichier complet

3. **Agents pour exploration**
   - Exploration = Agent séparé
   - Retourne résumé, pas dump

4. **Templates réutilisables**
   - Patterns stockés dans `learnings/`
   - Copy-paste plutôt que régénérer

### Métriques Tokens (Estimation)

| Action | Tokens Approx |
|--------|---------------|
| Lire fichier 100 lignes | ~500 |
| Générer composant React | ~300 |
| Exploration agent | ~1000 |
| Réponse standard | ~200 |

---

## Problème 4: Interruption Imprévue

### Auto-Save Périodique

Après chaque modification significative:
1. Commit git avec message descriptif
2. Update `.claude/BACKLOG.md`
3. Log dans `.claude/sessions/activity.log`

### Recovery Protocol

Si session interrompue brutalement:
```bash
# Voir dernières modifications
git log --oneline -10
git diff HEAD~1

# Voir état backlog
cat .claude/BACKLOG.md | grep "\[>\]"

# Voir dernière activité
tail -20 .claude/sessions/activity.log
```

---

## Templates de Relance

### Relance Générale
```
Lis CLAUDE.md et .claude/PROJECT.md, puis continue le travail.
Vérifie .claude/BACKLOG.md pour les tâches en cours [>].
```

### Relance Après Erreur
```
La session précédente s'est terminée sur une erreur.
Lis .claude/sessions/[dernier].md et résous le problème.
```

### Relance Feature Spécifique
```
Continue l'implémentation de [FEATURE].
État précédent: .claude/tasks/[FEATURE].md
```
