# API Quirks - Particularités des APIs Tierces

## Smartproxy

**Documentation:** https://www.smartproxy.fr/public-api/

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
- Toujours vérifier la signature
- Idempotency: utiliser `event.id` pour déduplication
- Retry automatique: 72h max

### Particularités
| Situation | Comportement | Action |
|-----------|--------------|--------|
| - | - | - |

---

## Template pour nouveau provider

```markdown
## [Nom Provider]

**Documentation:** [URL]

### Particularités connues
-

### Endpoints utilisés
| Endpoint | Usage | Notes |
|----------|-------|-------|

### Codes d'erreur spécifiques
| Code | Signification | Action |
|------|---------------|--------|

### Rate Limits
-

### Auth
-
```
