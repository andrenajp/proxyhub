# Anticipation Initiale - Risques & Prérequis

**Date:** 2026-02-21
**Agent:** ANTICIPATOR
**Phase:** Pré-développement

---

## Risques Identifiés

### R1: Dépendance APIs Providers
**Probabilité:** Haute
**Impact:** Critique
**Description:** Les APIs Smartproxy/PrivateProxy peuvent changer, être indisponibles, ou avoir des limites

**Mitigations:**
- [ ] Adapter pattern strict (déjà prévu)
- [ ] Cache agressif des données non-critiques
- [ ] Mode dégradé si provider down
- [ ] Minimum 2 providers actifs avant launch

### R2: Complexité Stripe Webhooks
**Probabilité:** Moyenne
**Impact:** Élevé
**Description:** Webhooks Stripe sont complexes, idempotency cruciale

**Mitigations:**
- [ ] Utiliser bibliothèque éprouvée (stripe-node)
- [ ] Idempotency keys stockées en DB
- [ ] Retry logic avec exponential backoff
- [ ] Reconciliation job horaire

### R3: Gestion Timezone/Expiration
**Probabilité:** Moyenne
**Impact:** Moyen
**Description:** Proxies expirent, utilisateurs dans différentes timezones

**Mitigations:**
- [ ] Tout en UTC côté serveur
- [ ] Affichage local côté client
- [ ] Buffer de 1h avant expiration réelle
- [ ] Notifications 24h, 6h, 1h avant

### R4: Scaling Coûts Vercel/Railway
**Probabilité:** Moyenne (si succès)
**Impact:** Moyen
**Description:** Coûts peuvent exploser avec le trafic

**Mitigations:**
- [ ] Monitoring coûts dès le début
- [ ] Alertes à 50%, 80%, 100% budget
- [ ] Plan de migration vers VPS si nécessaire
- [ ] Caching agressif (Redis/CDN)

### R5: Sécurité API Keys
**Probabilité:** Basse
**Impact:** Critique
**Description:** Fuite de credentials providers = catastrophe

**Mitigations:**
- [ ] Jamais de secrets dans le code
- [ ] Rotation régulière
- [ ] Accès minimal (least privilege)
- [ ] Audit logs sur usage

### R6: Contexte Claude Saturé
**Probabilité:** Haute
**Impact:** Moyen
**Description:** Projets longs = contexte plein = perte d'infos

**Mitigations:**
- [x] Système de checkpoints (.claude/sessions/)
- [x] Fichiers de contexte (.claude/*.md)
- [x] Chunking des tâches
- [ ] Résumés automatiques

---

## Prérequis Techniques

### Avant Phase 1 (Core Backend)
- [ ] Node.js 20+ installé
- [ ] pnpm installé
- [ ] PostgreSQL accessible (local ou Railway)
- [ ] Git configuré
- [ ] Compte GitHub créé
- [ ] VSCode + extensions recommandées

### Avant Phase 2 (Billing)
- [ ] Compte Stripe créé (test mode)
- [ ] Stripe CLI installé
- [ ] Webhook endpoint accessible (ngrok ou Stripe CLI)

### Avant Phase 3 (Providers)
- [ ] Compte Smartproxy reseller
- [ ] Compte PrivateProxy reseller
- [ ] Documentation APIs étudiée
- [ ] Credentials en .env.local

### Avant Launch
- [ ] Domaine acheté
- [ ] SSL configuré
- [ ] Stripe en mode live
- [ ] Sentry configuré
- [ ] Backups automatiques
- [ ] Monitoring actif

---

## Questions à Clarifier

| Question | Impact | Status |
|----------|--------|--------|
| Budget mensuel max infra? | Choix hébergement | À demander |
| Stripe Connect ou simple? | Architecture billing | À décider |
| Support niveau attendu? | Staffing | À définir |
| Pays cibles prioritaires? | Choix providers | À définir |
| Volumes attendus M1/M6/M12? | Dimensionnement | À estimer |

---

## Dépendances Externes

| Service | Criticité | Alternative |
|---------|-----------|-------------|
| Vercel | Haute | Railway, Fly.io |
| Railway (DB) | Haute | Supabase, Neon |
| Stripe | Critique | Aucune (standard) |
| Smartproxy | Haute | PrivateProxy |
| PrivateProxy | Haute | Smartproxy |
| Sentry | Moyenne | Axiom, self-hosted |
| Resend | Moyenne | Sendgrid, Postmark |

---

## Timeline Réaliste

```
Semaine 1-2: Setup + Auth + DB
Semaine 3-4: Billing Stripe
Semaine 5-6: Provider Integration
Semaine 7-8: Dashboard Client
Semaine 9-10: Admin + Polish
Semaine 11-12: Tests + Soft Launch
```

**Note:** Timeline ajustable selon disponibilité et complexité réelle.

---

## Prochaine Review ANTICIPATOR

**Planifiée:** Après Phase 1 complète
**Focus:** Revalider risques, identifier nouveaux blockers
