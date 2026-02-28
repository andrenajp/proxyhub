# Smartproxy API - Learnings

## Date: 2026-02-22

### Configuration API

**Base URL:** `https://api.smartproxy.com/v1`
**Auth:** Basic Auth avec API Key comme username, password vide

### Endpoints Utilisés

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/users` | GET | Liste tous les sub-users |
| `/users` | POST | Créer un sub-user |
| `/users/{id}` | GET | Détails d'un sub-user |
| `/users/{id}` | DELETE | Supprimer un sub-user |

### Format de Création Sub-User

```json
{
  "username": "string",
  "password": "string",
  "trafficLimit": 1073741824,
  "productType": "DYNAMIC_RESIDENTIAL_TRAFFIC",
  "remark": "user:xxx|sub:xxx|prod:xxx"
}
```

### Product Types Disponibles

- `DYNAMIC_RESIDENTIAL_TRAFFIC` - Residential rotating
- `DYNAMIC_DATACENTER_TRAFFIC` - Datacenter rotating
- `STATIC_RESIDENTIAL_TRAFFIC` - ISP/Static residential

### Points d'Attention

1. **Traffic Limit en bytes** - Convertir GB en bytes (* 1024^3)
2. **Rate Limiting** - Pas de limite documentée mais rester raisonnable
3. **Username unique** - Générer des usernames uniques par subscription
4. **Remark pour tracking** - Utiliser le champ remark pour lier à nos entités

### Erreurs Communes

| Code | Message | Solution |
|------|---------|----------|
| 401 | Unauthorized | Vérifier API key |
| 409 | Username exists | Générer un username différent |
| 400 | Invalid product type | Vérifier le type exact |

### Pattern d'Intégration

```typescript
// Auto-provisioning sur création subscription
const smartproxy = getProvider("smartproxy");
await smartproxy.createSubUser({
  username: `user_${subId}_${Date.now()}`,
  password: generateSecurePassword(),
  trafficLimitGB: product.bandwidth / ipCount,
  productType: mapProductType(product.proxyType),
  remark: `user:${userId}|sub:${subId}|prod:${productSlug}`,
});
```
