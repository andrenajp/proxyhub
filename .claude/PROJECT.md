# ProxyHub - SaaS Multi-Provider

## Vision
Plateforme de revente de proxys 100% automatisée, construite pour être revendue x3-x5.
**Méthode unique:** Construction 100% IA-assistée, autonomie maximale.

---

## Stack Technique (Optimisée IA)

```
Frontend:   Next.js 14 + TypeScript + Tailwind + shadcn/ui
Backend:    Next.js API Routes + tRPC
Database:   PostgreSQL + Prisma ORM
Auth:       NextAuth.js (Credentials + OAuth)
Billing:    Stripe (Subscriptions + Webhooks)
Queue:      Inngest (serverless, observable)
Deploy:     Vercel (frontend) + Railway (DB + workers)
Monitoring: Sentry + Axiom logs
```

---

## Infrastructure IA en Place

### Fichiers de Contexte
| Fichier | Rôle |
|---------|------|
| `CLAUDE.md` | Context auto-lu à chaque session |
| `.claude/PROJECT.md` | État global du projet |
| `.claude/BACKLOG.md` | Tâches organisées par phase |
| `.claude/AGENTS.md` | 10 agents spécialisés |

### Systèmes de Support
| Fichier | Rôle |
|---------|------|
| `.claude/CONTINUITY.md` | Gestion tokens, checkpoints, relance |
| `.claude/SECRETS.md` | Workflow création comptes, secrets |
| `.claude/MCP_SETUP.md` | Configuration MCPs recommandés |
| `.claude/AUTOMATION.md` | Jobs Inngest, cron, alertes |
| `.claude/QUICK_START.md` | Templates de relance rapide |

### Mémoire & Apprentissage
| Dossier | Contenu |
|---------|---------|
| `.claude/learnings/` | Patterns, API quirks |
| `.claude/decisions/` | ADRs (Architecture Decision Records) |
| `.claude/anticipations/` | Risques identifiés |
| `.claude/economics/` | Optimisation tokens |
| `.claude/sessions/` | Checkpoints de session |
| `.claude/bugs/` | Tracking bugs |

### Scripts
| Script | Usage |
|--------|-------|
| `scripts/claude-helper.sh status` | État du projet |
| `scripts/claude-helper.sh checkpoint` | Créer checkpoint |
| `scripts/claude-helper.sh resume` | Voir dernier checkpoint |
| `scripts/claude-helper.sh health` | Health check complet |

---

## Agents Disponibles (10)

1. **ARCHITECT** - Design système, ADRs
2. **BACKEND** - API, DB, business logic
3. **FRONTEND** - UI/UX, composants
4. **INTEGRATOR** - APIs tierces
5. **DEVOPS** - CI/CD, deploy
6. **QA** - Tests, validation
7. **REVIEWER** - Code review
8. **ANTICIPATOR** - Risques, prérequis
9. **ECONOMIST** - Optimisation coûts
10. **DOCUMENTOR** - Documentation

---

## État Actuel

### Phase 0: Infrastructure IA ✅
- [x] Système d'agents créé
- [x] Boucles de rétroaction définies
- [x] Gestion continuité/tokens
- [x] Workflow secrets documenté
- [x] MCPs identifiés
- [x] Automatisation planifiée
- [x] Scripts helper créés
- [x] Anticipation initiale faite
- [x] Projet technique initialisé
- [x] 10 agents convertis en /commands

### Phase 1: Core Backend ✅
- [x] Prisma schema complet (User, Product, Subscription, Proxy)
- [x] NextAuth.js avec credentials
- [x] Smartproxy adapter fonctionnel
- [x] Auto-provisioning des proxies

### Phase 3: Frontend ✅
- [x] Pages publiques (Home, Pricing, Locations, Features, Blog, Contact)
- [x] Calculateur de prix interactif
- [x] Dashboard avec overview
- [x] Gestion subscriptions avec proxies

### Prochaine Phase: Billing (Stripe)
- [ ] Setup Stripe SDK
- [ ] Checkout Session
- [ ] Webhooks

---

## Décisions Techniques

| # | Décision | Raison | ADR |
|---|----------|--------|-----|
| 1 | Next.js over Laravel | Meilleure interaction IA, TypeScript | ADR-001 |

---

## Providers Proxy

| Provider | Documentation | Status |
|----------|--------------|--------|
| Smartproxy | https://www.smartproxy.fr/public-api/ | À intégrer |
| PrivateProxy | https://privateproxy.me/reseller-api/ | À intégrer |

---

## Métriques Cibles

| Métrique | Cible Y1 |
|----------|----------|
| MRR | 5-10k€ |
| Churn | < 8% |
| Support | < 5h/semaine |
| Uptime | 99.9% |

---

## Commandes de Relance

```bash
# Status rapide
./scripts/claude-helper.sh status

# Créer checkpoint avant de partir
./scripts/claude-helper.sh checkpoint

# Reprendre après interruption
./scripts/claude-helper.sh resume
```

### Message de Relance Standard
```
Lis CLAUDE.md puis .claude/PROJECT.md et .claude/BACKLOG.md.
Résume l'état actuel et propose la prochaine action.
```
