# ADR-001: Choix de la Stack Technique

**Date:** 2026-02-21
**Statut:** Accepté
**Décideur:** Claude (AI) + Utilisateur

## Contexte

Le playbook initial proposait une stack Laravel/PHP. L'objectif est de maximiser l'autonomie de l'IA dans le développement tout en maintenant une qualité production-ready.

## Décision

Adopter la stack suivante:

| Layer | Technologie | Justification |
|-------|-------------|---------------|
| Frontend | Next.js 14 | SSR/SSG, React ecosystem |
| Language | TypeScript | Type safety, moins d'erreurs |
| Styling | Tailwind + shadcn/ui | Composants prêts, cohérence |
| API | tRPC | Type inference E2E |
| ORM | Prisma | Schema déclaratif, migrations |
| Database | PostgreSQL | Robuste, scalable |
| Auth | NextAuth.js | Standard, flexible |
| Queue | Inngest | Serverless, observable |
| Deploy | Vercel + Railway | CLI accessible, simple |
| Monitoring | Sentry + Axiom | Erreurs + logs |

## Alternatives Considérées

### Laravel/PHP (Playbook original)
- **Pour:** Écosystème mature, Laravel Cashier pour Stripe
- **Contre:** Type safety faible, moins d'outillage moderne, interaction IA moins fluide

### NestJS + TypeScript
- **Pour:** Structure solide, TypeScript natif
- **Contre:** Plus lourd, moins intégré que Next.js pour full-stack

### Remix
- **Pour:** Excellent pour forms, SSR natif
- **Contre:** Écosystème plus petit, moins de resources

## Conséquences

### Positives
- Code 100% TypeScript = moins de bugs runtime
- Prisma = migrations versionnées et prévisibles
- tRPC = pas de mismatch frontend/backend
- Vercel = déploiement automatique sur push

### Négatives
- Moins de packages Laravel (mais équivalents existent)
- Courbe d'apprentissage si habitué PHP

### Risques
- **Vendor lock-in Vercel:** Mitigé par Next.js open-source, déployable ailleurs
- **Prisma performance:** Acceptable pour notre scale, optimisable si besoin

## Métriques de Succès

- 0 erreur de type en production
- Temps de déploiement < 2 min
- Time-to-first-feature < 1 semaine

## Notes

Cette décision sera réévaluée si:
- Performance Prisma insuffisante (passer à Drizzle)
- Coûts Vercel excessifs (migrer vers Railway full)
