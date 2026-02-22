# API Quirks - Particularités des APIs Tierces

## Smartproxy (Decodo)

**Documentation:** https://github.com/Smartproxy/Smartproxy-API
**Base URL:** `https://api.decodo.com/v1` (anciennement `api.smartproxy.com/v1`)

### Rebranding Alert
Smartproxy a été rebrandé en **Decodo** en 2024. Les URLs ont changé:
- `smartproxy.com` → `decodo.com`
- `api.smartproxy.com` → `api.decodo.com`
- `help.smartproxy.com` → `help.decodo.com`

### Authentication
| Aspect | Détail |
|--------|--------|
| Méthode | POST /auth/ avec username/password |
| Réponse | `{ user_id, token }` |
| Token type | JWT (Bearer) |
| Durée validité | ~24 heures |
| Header | `Authorization: Bearer {token}` |

### Particularités connues
- Le `user_id` retourné par /auth doit être utilisé dans tous les endpoints
- Les sub-users sont les "proxies" que les clients utilisent
- Le traffic est mesuré en bytes
- Les sessions peuvent durer jusqu'à 24h

### Endpoints utilisés
| Endpoint | Usage | Notes |
|----------|-------|-------|
| `POST /auth/` | Login | Retourne user_id + token |
| `GET /users/{id}/sub-users` | Liste proxies | Paginé? À vérifier |
| `POST /users/{id}/sub-users` | Créer proxy | username, password, service_type |
| `PUT /users/{id}/sub-users/{subId}` | Modifier | traffic_limit, password |
| `DELETE /users/{id}/sub-users/{subId}` | Supprimer | Retourne 204 |
| `GET /users/{id}/subscriptions` | Info compte | traffic_limit, valid_to |
| `GET /endpoints` | Liste endpoints | hostname, ports par type |
| `POST /users/{id}/whitelisted-ips` | Ajouter IP | IPAddressList: [] |

### Codes d'erreur spécifiques
| Code | Signification | Action |
|------|---------------|--------|
| 401 | Token expiré/invalide | Ré-authentifier |
| 403 | Pas de permission | Vérifier subscription |
| 404 | Ressource non trouvée | Vérifier IDs |
| 429 | Rate limit | Attendre + retry |

### Rate Limits
- Non documentés officiellement
- Recommandation: max 10 req/sec
- Exponential backoff si 429

### Service Types
| Type | Description |
|------|-------------|
| `residential` | IPs résidentielles |
| `datacenter` | IPs datacenter |
| `mobile` | IPs mobiles |
| `isp` | IPs ISP statiques |

### Proxy Connection Format
```
Host: gate.decodo.com (ou selon endpoint)
Port: 7000-10000 (selon service)
Auth: username:password ou IP whitelist
Protocols: HTTP, HTTPS, SOCKS5
```

### Session Control
- Sessions sticky jusqu'à 24h
- Format username: `user-{username}-session-{sessionId}`
- SessionId peut être n'importe quel string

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
