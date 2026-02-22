# Gestion des Secrets & Comptes

## Principe Fondamental

**Je ne dois JAMAIS voir les mots de passe en clair dans le chat.**

Toute credential doit passer par:
1. Variables d'environnement (`.env`)
2. Gestionnaire de secrets (Bitwarden/1Password)
3. Vault chiffré

---

## Architecture Secrets

```
┌─────────────────────────────────────────────────────┐
│                    TOI (Humain)                      │
│         Seul à connaître le master password          │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│              BITWARDEN / 1PASSWORD                   │
│    - Stockage chiffré                                │
│    - Génération mots de passe                        │
│    - CLI accessible                                  │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│                    .env.local                        │
│    - Variables pour le dev                           │
│    - JAMAIS commité                                  │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│              VERCEL / RAILWAY ENV                    │
│    - Variables de production                         │
│    - Chiffrées at rest                               │
└─────────────────────────────────────────────────────┘
```

---

## Workflow Création de Compte

### Étape 1: Je prépare
```markdown
## Compte à créer: [SERVICE]

**URL:** https://example.com/signup
**Email à utiliser:** tech@[ton-domaine].com
**Username suggéré:** proxyhub_admin

### Informations requises:
- [ ] Email
- [ ] Password (générer via Bitwarden)
- [ ] Nom société
- [ ] ...

### Après création, stocker:
- API Key → Bitwarden → .env.local
- Webhook Secret → Bitwarden → .env.local
```

### Étape 2: Tu exécutes
1. Ouvre Bitwarden
2. Génère mot de passe (20+ chars, symbols)
3. Crée le compte
4. Stocke dans Bitwarden
5. Copie les clés API dans `.env.local`

### Étape 3: Tu me confirmes
```
Compte [SERVICE] créé. Variables ajoutées à .env.local:
- SERVICE_API_KEY=***
- SERVICE_WEBHOOK_SECRET=***
```

Je peux alors continuer l'intégration.

---

## Setup Bitwarden CLI (Recommandé)

```bash
# Install
brew install bitwarden-cli

# Login (une seule fois)
bw login

# Unlock (chaque session)
export BW_SESSION=$(bw unlock --raw)

# Générer mot de passe
bw generate -ulns --length 24

# Créer entrée
bw create item '{
  "type": 1,
  "name": "Stripe Production",
  "login": {
    "username": "tech@proxyhub.com",
    "password": "...",
    "uris": [{"uri": "https://stripe.com"}]
  },
  "fields": [
    {"name": "API_KEY", "value": "sk_live_..."},
    {"name": "WEBHOOK_SECRET", "value": "whsec_..."}
  ]
}'

# Récupérer secret (pour .env)
bw get item "Stripe Production" | jq -r '.fields[] | select(.name=="API_KEY") | .value'
```

---

## Template .env.example

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/proxyhub"

# Auth
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."

# Proxy Providers
SMARTPROXY_API_KEY=""
SMARTPROXY_API_SECRET=""
PRIVATEPROXY_API_KEY=""
PRIVATEPROXY_RESELLER_ID=""

# Email (Resend ou autre)
RESEND_API_KEY=""

# Monitoring
SENTRY_DSN=""
```

---

## Comptes à Créer (Checklist)

### Priorité 1 - Infrastructure
| Service | Usage | Status |
|---------|-------|--------|
| Vercel | Hosting frontend | [ ] |
| Railway | DB + workers | [ ] |
| GitHub | Code repository | [ ] |

### Priorité 2 - Business
| Service | Usage | Status |
|---------|-------|--------|
| Stripe | Paiements | [ ] |
| Resend | Emails transactionnels | [ ] |

### Priorité 3 - Providers
| Service | Usage | Status |
|---------|-------|--------|
| Smartproxy | Provider proxy | [ ] |
| PrivateProxy | Provider proxy | [ ] |

### Priorité 4 - Monitoring
| Service | Usage | Status |
|---------|-------|--------|
| Sentry | Error tracking | [ ] |
| Axiom | Logs | [ ] |
| BetterUptime | Uptime monitoring | [ ] |

---

## Rotation des Secrets

### Schedule
| Type | Fréquence |
|------|-----------|
| API Keys providers | 90 jours |
| Database password | 180 jours |
| JWT Secret | 365 jours |
| Webhook secrets | Sur incident |

### Procédure
1. Générer nouveau secret dans Bitwarden
2. Ajouter à l'environnement (sans supprimer l'ancien)
3. Déployer
4. Vérifier que tout fonctionne
5. Supprimer l'ancien secret
6. Mettre à jour Bitwarden

---

## En Cas de Fuite

```markdown
## INCIDENT: Secret Exposé

**Date:** [DATE]
**Secret:** [TYPE - pas la valeur!]
**Exposition:** [Comment découvert]

### Actions Immédiates:
1. [ ] Révoquer le secret côté provider
2. [ ] Générer nouveau secret
3. [ ] Déployer avec nouveau secret
4. [ ] Vérifier logs pour usage malveillant
5. [ ] Post-mortem
```
