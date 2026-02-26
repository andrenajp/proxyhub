# Backlog de Tâches

## Statuts
- `[ ]` À faire
- `[>]` En cours
- `[x]` Terminé
- `[!]` Bloqué

---

## Phase 0: Infrastructure IA ✅

### Setup Projet
- [x] Initialiser repo Git
- [x] Créer projet Next.js 14 + TypeScript
- [x] Configurer ESLint + Prettier strict
- [x] Setup Prisma + PostgreSQL
- [x] Configurer variables d'environnement (.env.example)
- [ ] Setup Vitest + Playwright

### Outils d'Autonomie
- [x] Créer système d'agents (.claude/AGENTS.md)
- [x] Créer boucles de rétroaction (.claude/FEEDBACK_LOOPS.md)
- [x] Créer commands/skills pour agents
- [ ] Créer premiers fichiers de learnings
- [ ] Setup CI/CD GitHub Actions

---

## Phase 1: Core Backend ✅

### Database Schema
- [x] Modèle User (auth)
- [x] Modèle Provider (fournisseurs proxy)
- [x] Modèle Product (plans de vente)
- [x] Modèle Subscription (abonnements)
- [x] Modèle Proxy (instances provisionnées)
- [ ] Modèle Transaction (historique billing)

### Auth System
- [x] NextAuth.js configuration
- [x] Login/Register pages
- [ ] Email verification
- [ ] Password reset
- [x] Session management

### Provider Adapters
- [x] Interface ProviderAdapter
- [x] SmartproxyAdapter
- [ ] PrivateProxyAdapter
- [x] Factory pattern pour sélection

### Provisioning Engine
- [x] createProxy() - auto-provisioning avec Smartproxy
- [ ] suspendProxy()
- [ ] renewProxy()
- [ ] deleteProxy()
- [ ] Strategy pattern (primary/cheapest/failover)

---

## Phase 2: Billing ✅

### Stripe Integration
- [x] Setup Stripe SDK
- [x] Créer products/prices dans Stripe
- [x] Checkout Session (`/api/checkout`)
- [x] Customer Portal (`/api/portal`)
- [x] Webhook handlers (`/api/webhooks/stripe`)

### Webhook Events
- [x] checkout.session.completed
- [x] invoice.paid
- [x] invoice.payment_failed
- [x] customer.subscription.updated
- [x] customer.subscription.deleted

### Emails Transactionnels
- [x] Système email avec Resend (`/lib/email.ts`)
- [x] Welcome email
- [x] Subscription confirmed
- [x] Payment failed (service suspendu)
- [x] Service restored
- [x] Subscription cancelled
- [x] Renewal success

---

## Phase 3: Frontend ✅

### Public Pages
- [x] Home (landing)
- [x] Pricing (avec calculateur interactif)
- [x] Locations (pays disponibles)
- [x] Features
- [x] Blog (structure)
- [x] Contact

### Dashboard Client
- [x] Vue d'ensemble
- [x] Liste des proxys avec credentials
- [x] Gestion abonnements
- [ ] Historique factures
- [ ] Statistiques usage bandwidth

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
- [x] Input validation (Zod)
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

## Prochaines Priorités

1. **Stripe Integration** - Intégrer paiements réels
2. **Email verification** - Vérification compte utilisateur
3. **Provider health checks** - Monitoring Smartproxy
4. **Admin Panel** - Gestion users et providers

---

## Notes de Session

**2026-02-23:**
- Audit complet par agents (QA, Reviewer, Anticipator, Economist, Documentor)
- CRITIQUE: Pricing corrigé (marges négatives → 38-50% de marge)
- 7 risques critiques identifiés (XSS, rate limiting, transactions, etc.)
- Documentation: 0/10 externe, 9/10 interne (.claude/)

**2026-02-22:**
- Pages publiques créées avec design moderne
- Calculateur de prix interactif implémenté
- Auto-provisioning Smartproxy fonctionnel
- Parcours client simplifié (moins d'étapes)
- 10 agents convertis en commandes Claude

---

## Audit 2026-02-23 - Tâches Identifiées

### P0 - BLOQUANTS PRODUCTION ✅ TERMINÉ
- [x] Corriger le pricing (marges négatives → positives)
- [x] Ajouter rate limiting (upstash-redis) → src/lib/rate-limit.ts
- [x] Sanitiser templates email (XSS) → escapeHtml() dans src/lib/email.ts
- [x] Transactions Prisma atomiques → $transaction dans webhooks
- [x] Valider webhooks avec Zod → schemas dans webhooks/stripe/route.ts
- [x] Chiffrer credentials DB → src/lib/encryption.ts (AES-256-GCM)
- [x] Logging webhooks + alertes → src/lib/webhook-logger.ts + Discord

### P1 - Avant MVP
- [ ] Email verification
- [ ] Password reset
- [ ] Retry logic Smartproxy (p-retry)
- [ ] Health checks providers (Inngest cron)
- [ ] Audit logs
- [ ] Tests unitaires (Vitest)
- [ ] README.md principal
- [ ] Documentation API

### P2 - Post-MVP
- [ ] PrivateProxyAdapter
- [ ] Admin Panel complet
- [ ] Historique factures
- [ ] Statistiques bandwidth
- [ ] Setup Sentry
- [ ] CI/CD GitHub Actions
- [ ] SEO (sitemap, meta tags)
