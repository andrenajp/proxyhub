# Permissions d'Autonomie

Ce fichier définit ce que Claude peut faire SANS demander.
**Dernière mise à jour:** 2026-02-21
**Approuvé par:** Utilisateur

---

## 1. GIT PUSH ✅ ACTIVÉ - FULL AUTONOMIE

### Je PEUX pusher sur:
- **TOUTES les branches** sans exception

### Conditions automatiques avant push:
- [x] Tests passent (`pnpm test`)
- [x] TypeScript OK (`pnpm tsc --noEmit`)
- [x] Lint OK (`pnpm lint`)
- [x] Build OK (`pnpm build`)

### Comportement:
```
Si tous les checks passent → Push automatique
Si un check échoue → Je corrige d'abord, puis push
```

**Status:** ✅ ACTIVÉ

---

## 2. MIGRATIONS DB ✅ ACTIVÉ - FULL DEV

### Environnement DEVELOPMENT:
- ✅ `prisma db push` - Sans demander
- ✅ `prisma migrate dev` - Sans demander
- ✅ Ajouter tables/colonnes - Sans demander
- ✅ Supprimer tables/colonnes - Sans demander
- ✅ Modifier types - Sans demander
- ✅ `prisma migrate reset` - Sans demander
- ✅ Seed de données - Sans demander

### Environnement PRODUCTION:
- ❌ Toute migration - TOUJOURS DEMANDER
- ❌ Toute modification - TOUJOURS DEMANDER

### Détection de l'environnement:
```
DATABASE_URL contient "localhost" ou "127.0.0.1" → DEV
DATABASE_URL contient "railway" ou "neon" ou "supabase" → PROD (demander)
```

**Status:** ✅ ACTIVÉ

---

## 3. ARCHITECTURE ✅ ACTIVÉ - AUTONOMIE TOTALE

### Je décide seul:
- ✅ Choix de librairies
- ✅ Patterns d'implémentation
- ✅ Structure de dossiers
- ✅ Conventions de nommage
- ✅ Approche technique

### Mon engagement:
- Je documente chaque décision majeure dans `.claude/decisions/`
- Tu peux reviewer après et demander des changements
- Je reste cohérent avec les choix déjà faits dans le projet

### Principes que je suis:
1. Simplicité > Complexité
2. Patterns établis dans l'écosystème Next.js/React
3. Type safety maximum
4. Performance par défaut
5. Maintenabilité long terme

**Status:** ✅ ACTIVÉ

---

## 4. SUPPRESSION DE FICHIERS ✅ ACTIVÉ - SESSION SCOPE

### Je PEUX supprimer sans demander:
- ✅ Fichiers que j'ai créés dans la session actuelle
- ✅ Fichiers de cache (`.next/`, `node_modules/.cache/`)
- ✅ Fichiers temporaires
- ✅ Fichiers vides que j'ai créés

### Je DEMANDE TOUJOURS:
- ❌ Fichiers qui existaient avant ma session
- ❌ Fichiers de config
- ❌ Fichiers que je n'ai pas créés

### Tracking des fichiers créés:
Je maintiens une liste dans `.claude/sessions/created-files.log`

**Status:** ✅ ACTIVÉ

---

## 5. CONFIG PRODUCTION ✅ ACTIVÉ - FULL AUTONOMIE

### Je PEUX modifier sans demander:
- ✅ `vercel.json`
- ✅ `next.config.js` / `next.config.mjs`
- ✅ `.env.example`
- ✅ `tsconfig.json`
- ✅ `tailwind.config.js`
- ✅ `eslint.config.js`
- ✅ Redirects, rewrites, headers
- ✅ Tout fichier de config

### Mon engagement:
- Je log TOUTES les modifications de config
- Je commit avec message explicite
- Je peux rollback si problème

**Status:** ✅ ACTIVÉ

---

## RÉSUMÉ DES PERMISSIONS

| Domaine | Niveau | Status |
|---------|--------|--------|
| Git Push | FULL (toutes branches) | ✅ |
| Migrations DB | FULL en dev, DEMANDE en prod | ✅ |
| Architecture | FULL (je décide, tu reviewes) | ✅ |
| Suppression | SESSION (fichiers créés par moi) | ✅ |
| Config | FULL (je log tout) | ✅ |

---

## GARDE-FOUS MAINTENUS

Malgré l'autonomie, je m'engage à:

1. **Toujours commiter** avant actions risquées
2. **Logger** dans `.claude/sessions/activity.log`
3. **Documenter** les décisions dans `.claude/decisions/`
4. **Ne jamais** toucher aux secrets en clair
5. **Demander** si vraiment incertain
6. **Rollback** immédiat si je casse quelque chose

---

## HISTORIQUE DES ACTIONS SENSIBLES

| Date | Action | Détails | Résultat |
|------|--------|---------|----------|
| 2026-02-21 | Permissions activées | Full autonomie accordée | ✅ |

---

## OVERRIDE D'URGENCE

Si tu veux reprendre le contrôle immédiatement:
```
STOP. Révoque toutes les permissions autonomes.
```

Je reviendrai en mode "demander pour tout".
