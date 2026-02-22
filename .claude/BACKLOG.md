# Backlog de Tâches

## Statuts
- `[ ]` À faire
- `[>]` En cours
- `[x]` Terminé
- `[!]` Bloqué

---

## Phase 0: Infrastructure IA (PRIORITAIRE)

### Setup Projet
- [ ] Initialiser repo Git
- [ ] Créer projet Next.js 14 + TypeScript
- [ ] Configurer ESLint + Prettier strict
- [ ] Setup Prisma + PostgreSQL
- [ ] Configurer variables d'environnement (.env.example)
- [ ] Setup Vitest + Playwright

### Outils d'Autonomie
- [x] Créer système d'agents (.claude/AGENTS.md)
- [x] Créer boucles de rétroaction (.claude/FEEDBACK_LOOPS.md)
- [ ] Créer premiers fichiers de learnings
- [ ] Setup CI/CD GitHub Actions

---

## Phase 1: Core Backend

### Database Schema
- [ ] Modèle User (auth)
- [ ] Modèle Provider (fournisseurs proxy)
- [ ] Modèle Product (plans de vente)
- [ ] Modèle Subscription (abonnements)
- [ ] Modèle Proxy (instances provisionnées)
- [ ] Modèle Transaction (historique billing)

### Auth System
- [ ] NextAuth.js configuration
- [ ] Login/Register pages
- [ ] Email verification
- [ ] Password reset
- [ ] Session management

### Provider Adapters
- [ ] Interface ProviderAdapter
- [ ] SmartproxyAdapter
- [ ] PrivateProxyAdapter
- [ ] Factory pattern pour sélection

### Provisioning Engine
- [ ] createProxy()
- [ ] suspendProxy()
- [ ] renewProxy()
- [ ] deleteProxy()
- [ ] Strategy pattern (primary/cheapest/failover)

---

## Phase 2: Billing

### Stripe Integration
- [ ] Setup Stripe SDK
- [ ] Créer products/prices dans Stripe
- [ ] Checkout Session
- [ ] Customer Portal
- [ ] Webhook handlers

### Webhook Events
- [ ] subscription.created
- [ ] invoice.paid
- [ ] payment_failed
- [ ] subscription.cancelled

---

## Phase 3: Frontend

### Public Pages
- [ ] Home (landing)
- [ ] Pricing
- [ ] Locations (pays disponibles)
- [ ] Blog (structure)
- [ ] Contact

### Dashboard Client
- [ ] Vue d'ensemble
- [ ] Liste des proxys
- [ ] Credentials & usage
- [ ] Historique factures
- [ ] Gestion abonnement

### Admin Panel
- [ ] Stats globales
- [ ] Gestion users
- [ ] Gestion providers
- [ ] Logs système

---

## Phase 4: Production

### Sécurité
- [ ] Rate limiting
- [ ] CSRF protection
- [ ] Input validation (Zod)
- [ ] API credentials encryption
- [ ] Audit logs

### Monitoring
- [ ] Sentry error tracking
- [ ] Provider health checks
- [ ] Alertes (PagerDuty ou Discord)
- [ ] Dashboard métriques

### SEO
- [ ] Meta tags dynamiques
- [ ] Sitemap
- [ ] robots.txt
- [ ] Landing pages niches

---

## Notes de Session

<!-- Espace pour notes rapides pendant le travail -->
