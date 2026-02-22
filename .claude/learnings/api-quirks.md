# API Quirks - Particularités des APIs Tierces

## Smartproxy

**Documentation:** https://www.smartproxy.org/openapi-doc/auth.html
**Base URL:** `https://api.smartproxy.org`

### Authentication
| Aspect | Détail |
|--------|--------|
| Méthode | `app_key` en query param ou POST body |
| Où trouver | Dashboard > Personal Center > API Settings |
| Header | Non requis (auth via app_key param) |

### Particularités connues
- Auth simple via `app_key` (pas de JWT/Bearer)
- Les "whitelist accounts" sont les comptes proxy (sub-users)
- Le traffic est mesuré en bytes
- Product types: 9=dynamic residential, 14=static datacenter, 25=static residential

### Endpoints utilisés
| Endpoint | Usage | Notes |
|----------|-------|-------|
| `GET /pub/whitelist-account/list` | Liste comptes proxy | Retourne list[] |
| `POST /pub/whitelist-account/add` | Créer compte | accounts=user:pass |
| `POST /pub/whitelist-account/delete` | Supprimer | accounts=username |
| `POST /pub/whitelist-account/change-password` | Modifier mdp | account, password |
| `POST /pub/whitelist-account/change-limit` | Modifier limite | account, limit |
| `POST /pub/whitelist-account/enable` | Activer | accounts=username |
| `POST /pub/whitelist-account/disable` | Désactiver | accounts=username |
| `GET /pub/ip/v3` | Extraire IPs dynamiques | cc, num, life, format |
| `GET /pub/ip/get-static-ip` | Liste IPs statiques | country_code, product_type |

### Response Format
```json
{
  "code": 200,
  "msg": "success",
  "data": { ... }
}
```

### Codes d'erreur spécifiques
| Code | Signification | Action |
|------|---------------|--------|
| 401 | app_key invalide | Vérifier clé |
| 403 | Pas de permission | Vérifier subscription |
| 404 | Ressource non trouvée | Vérifier paramètres |

### Product Types
| Code | Description |
|------|-------------|
| 9 | Dynamic Residential (traffic-based) |
| 11 | Dynamic Residential (IP-based) |
| 14 | Static Datacenter IP |
| 25 | Static Residential IP |

### Proxy Connection Format
```
Host: gate.smartproxy.org
Port: 7000-10000 (selon service)
Auth: username:password (créé via whitelist-account)
Protocols: HTTP, HTTPS, SOCKS5
```

### IP Extraction Options
- `cc`: Country code (ex: US, FR)
- `state`: State/region
- `city`: City name
- `num`: Number of IPs (1-1000)
- `life`: Session duration in minutes
- `ep`: Endpoint region (us, hk, de)

---

## PrivateProxy

**Documentation:** https://privateproxy.me/reseller-api/

### Particularités connues
- (À documenter lors de l'intégration)

### Endpoints utilisés
| Endpoint | Usage | Notes |
|----------|-------|-------|
| - | - | - |

### Codes d'erreur spécifiques
| Code | Signification | Action |
|------|---------------|--------|
| - | - | - |

---

## Stripe

### Webhooks
- Toujours vérifier la signature avec `stripe.webhooks.constructEvent()`
- Idempotency: utiliser `event.id` pour déduplication
- Retry automatique: jusqu'à 72h, exponential backoff
- Ordre non garanti: ne pas dépendre de l'ordre des events

### Particularités
| Situation | Comportement | Action |
|-----------|--------------|--------|
| Webhook échoue | Retry auto | Implémenter idempotency |
| Subscription sans paiement | Status `incomplete` | Attendre `invoice.paid` |
| Paiement échoue | Status `past_due` | Envoyer relance |
| Card update | Nouveau `payment_method` | Attacher au customer |

### Events importants
| Event | Quand | Action |
|-------|-------|--------|
| `customer.subscription.created` | Nouvel abo | Créer subscription DB |
| `invoice.paid` | Paiement OK | Provisionner proxies |
| `invoice.payment_failed` | Échec | Notifier + retry |
| `customer.subscription.deleted` | Annulation | Suspendre proxies |

---

## Template pour nouveau provider

```markdown
## [Nom Provider]

**Documentation:** [URL]

### Particularités connues
-

### Authentication
| Aspect | Détail |
|--------|--------|
| Méthode | |
| Token type | |
| Durée | |

### Endpoints utilisés
| Endpoint | Usage | Notes |
|----------|-------|-------|

### Codes d'erreur spécifiques
| Code | Signification | Action |
|------|---------------|--------|

### Rate Limits
-
```
