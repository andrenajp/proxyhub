# ProxyHub - Context Claude

Ce fichier est automatiquement lu par Claude Code au début de chaque session.

## Projet

**Type:** SaaS de revente de proxys multi-provider
**Objectif:** MRR 5-10k€ Y1, revente x3-x5 Y3
**Méthode:** Construction 100% IA-assistée, autonomie maximale

## Stack

```
Next.js 14 + TypeScript + Tailwind + shadcn/ui
tRPC + Prisma + PostgreSQL
NextAuth.js + Stripe + Inngest
Vercel + Railway
```

## Structure Projet

```
/
├── .claude/           # Système d'autonomie IA
│   ├── PROJECT.md     # État global du projet
│   ├── AGENTS.md      # Définition des agents
│   ├── FEEDBACK_LOOPS.md
│   ├── BACKLOG.md     # Tâches à faire
│   ├── learnings/     # Mémoire des patterns
│   ├── decisions/     # ADRs
│   ├── bugs/          # Tracking bugs
│   └── tasks/         # Tâches en cours
├── src/
│   ├── app/           # Pages Next.js (App Router)
│   ├── components/    # Composants React
│   ├── server/        # API tRPC + business logic
│   └── lib/           # Utilitaires + intégrations
├── prisma/            # Schema + migrations
└── tests/             # Tests Vitest + Playwright
```

## Commandes Clés

```bash
pnpm dev          # Dev server
pnpm build        # Build production
pnpm test         # Run tests
pnpm db:push      # Push schema to DB
pnpm db:migrate   # Create migration
pnpm db:studio    # Prisma Studio GUI
```

## Conventions

- **Commits:** Conventional commits (feat:, fix:, chore:)
- **Branches:** feature/xxx, fix/xxx, chore/xxx
- **Tests:** Chaque feature doit avoir des tests
- **Types:** Pas de `any`, Zod pour validation

## Workflow Standard

1. Lire `.claude/BACKLOG.md` pour voir les tâches
2. Choisir une tâche et la marquer `[>]`
3. Implémenter avec tests
4. Documenter learnings si applicable
5. Marquer `[x]` et proposer PR

## Providers Proxy

| Provider | Doc | Status |
|----------|-----|--------|
| Smartproxy | https://www.smartproxy.fr/public-api/ | À intégrer |
| PrivateProxy | https://privateproxy.me/reseller-api/ | À intégrer |

## Liens Utiles

- Prisma: https://www.prisma.io/docs
- tRPC: https://trpc.io/docs
- shadcn/ui: https://ui.shadcn.com
- NextAuth: https://next-auth.js.org
- Stripe: https://stripe.com/docs

## Notes pour Claude

- Toujours lire PROJECT.md avant de commencer
- Mettre à jour BACKLOG.md après chaque session
- Logger les erreurs inhabituelles dans learnings/
- Créer un ADR pour chaque décision majeure
- Demander clarification plutôt que deviner
