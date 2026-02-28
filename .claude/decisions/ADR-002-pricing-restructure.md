# ADR-002: Restructuration des Prix et Produits

## Date
2026-02-22

## Contexte
Analyse concurrentielle montrant que les prix actuels de ProxyHub sont 3-5x plus élevés que le marché.

## Benchmark
| Concurrent | Residential /GB | Modèle |
|------------|-----------------|--------|
| Decodo | $1.50-3.50 | Pay-as-you-go + plans |
| BestProxy | ~$3.40 | Calculateur volume |
| ProxyHub (actuel) | $9-15 | Plans fixes |

## Décision

### 1. Nouvelle Structure Tarifaire

#### Residential Proxies (Rotating)
| Plan | GB | Prix | /GB | Marge sur Decodo |
|------|-----|------|-----|------------------|
| Starter | 2 GB | $8 | $4.00 | +100% |
| Basic | 10 GB | $35 | $3.50 | +94% |
| Pro | 25 GB | $75 | $3.00 | +76% |
| Business | 50 GB | $125 | $2.50 | +67% |
| Enterprise | 100 GB | $200 | $2.00 | +33% |

#### Residential Proxies (Sticky/Static)
| Plan | IPs | Prix/mois | Inclus |
|------|-----|-----------|--------|
| Starter | 5 IPs | $25 | 5GB traffic |
| Pro | 20 IPs | $80 | 20GB traffic |
| Business | 50 IPs | $175 | 50GB traffic |

#### Datacenter Proxies
| Plan | IPs | Prix/mois | Bandwidth |
|------|-----|-----------|-----------|
| Starter | 10 IPs | $20 | Unlimited |
| Pro | 50 IPs | $75 | Unlimited |
| Business | 200 IPs | $250 | Unlimited |
| Enterprise | 500 IPs | $500 | Unlimited |

### 2. Remises

#### Par Période
- Mensuel: Prix de base
- Trimestriel: -5%
- Semestriel: -12%
- Annuel: -25%

#### Par Volume (cumulatif)
- 1-9 unités: Prix de base
- 10-24: -5%
- 25-49: -10%
- 50-99: -15%
- 100+: -20%

### 3. Features par Niveau

| Feature | Starter | Pro | Business | Enterprise |
|---------|---------|-----|----------|------------|
| HTTP/HTTPS | ✅ | ✅ | ✅ | ✅ |
| SOCKS5 | ❌ | ✅ | ✅ | ✅ |
| Country targeting | ✅ | ✅ | ✅ | ✅ |
| City targeting | ❌ | ✅ | ✅ | ✅ |
| State targeting | ❌ | ❌ | ✅ | ✅ |
| API Access | ❌ | ✅ | ✅ | ✅ |
| Concurrent sessions | 100 | 500 | 2000 | Unlimited |
| Support | Email | Email | Priority | Dédié |

### 4. Schema DB à Modifier

```prisma
model Product {
  // Ajouter
  sessionType     SessionType   @default(ROTATING) // ROTATING, STICKY
  protocols       String[]      // ["HTTP", "HTTPS", "SOCKS5"]
  locations       Json          // { countries: [], cities: [], states: [] }
  concurrentLimit Int?          // Limite sessions simultanées
  apiAccess       Boolean       @default(false)

  // Remises
  volumeDiscounts Json?         // { "10": 5, "25": 10, "50": 15, "100": 20 }
  periodDiscounts Json?         // { "quarterly": 5, "semiannual": 12, "annual": 25 }
}

enum SessionType {
  ROTATING
  STICKY
}
```

## Conséquences

### Positif
- Prix compétitifs (alignés marché)
- Plus de choix pour les clients
- Meilleures marges sur volumes
- Fidélisation via remises période

### Négatif
- Migration produits existants
- Complexité accrue
- Besoin d'un calculateur de prix

## Implémentation

1. **Phase 1**: Mettre à jour le schema Prisma
2. **Phase 2**: Créer les nouveaux produits
3. **Phase 3**: Ajouter le calculateur de prix (frontend)
4. **Phase 4**: Implémenter les remises volume/période
5. **Phase 5**: Ajouter le ciblage géo et SOCKS5

## Status
IMPLEMENTED - 2026-02-22

### Implementation Details
- Schema updated with new fields (sessionType, protocols, geo targeting, discounts)
- 12 new products created (5 Residential Rotating, 3 Residential Sticky, 4 Datacenter)
- Volume/period discount calculation logic in src/lib/pricing.ts
- Pricing calculator API at /api/pricing/calculate
- Interactive products page with pricing calculator at /products
