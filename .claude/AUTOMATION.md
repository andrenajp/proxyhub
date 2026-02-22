# Automatisation & Tâches Planifiées

## Architecture d'Automatisation

```
┌──────────────────────────────────────────────────────────┐
│                    INNGEST (Serverless)                   │
│                                                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │ Health Check│  │ Billing Sync│  │ Proxy Renew │       │
│  │  (5 min)    │  │  (1 hour)   │  │  (daily)    │       │
│  └─────────────┘  └─────────────┘  └─────────────┘       │
│                                                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │ Report Gen  │  │ Cleanup Old │  │ Alert Check │       │
│  │  (daily)    │  │  (weekly)   │  │  (1 min)    │       │
│  └─────────────┘  └─────────────┘  └─────────────┘       │
└──────────────────────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│                    NOTIFICATIONS                          │
│                                                           │
│  Discord/Slack ← Erreurs critiques                       │
│  Email ← Rapports quotidiens                             │
│  Dashboard ← Métriques temps réel                        │
└──────────────────────────────────────────────────────────┘
```

---

## Jobs Inngest à Implémenter

### 1. Health Check Providers (Toutes les 5 minutes)

```typescript
// src/inngest/functions/health-check.ts
import { inngest } from "@/lib/inngest";
import { db } from "@/lib/db";

export const healthCheck = inngest.createFunction(
  { id: "health-check-providers" },
  { cron: "*/5 * * * *" }, // Every 5 minutes
  async ({ step }) => {
    const providers = await step.run("get-providers", async () => {
      return db.provider.findMany({ where: { active: true } });
    });

    for (const provider of providers) {
      await step.run(`check-${provider.name}`, async () => {
        const isHealthy = await checkProviderAPI(provider);

        await db.provider.update({
          where: { id: provider.id },
          data: {
            healthStatus: isHealthy ? "healthy" : "degraded",
            lastCheckedAt: new Date(),
          },
        });

        if (!isHealthy) {
          await sendAlert({
            type: "provider_down",
            provider: provider.name,
            timestamp: new Date(),
          });
        }
      });
    }
  }
);
```

### 2. Sync Stripe Subscriptions (Toutes les heures)

```typescript
export const syncStripeSubscriptions = inngest.createFunction(
  { id: "sync-stripe-subscriptions" },
  { cron: "0 * * * *" }, // Every hour
  async ({ step }) => {
    // Récupérer toutes les subscriptions Stripe
    // Vérifier cohérence avec notre DB
    // Corriger les incohérences
    // Logger les anomalies
  }
);
```

### 3. Auto-Renew Proxies (Daily à 2h)

```typescript
export const autoRenewProxies = inngest.createFunction(
  { id: "auto-renew-proxies" },
  { cron: "0 2 * * *" }, // 2 AM daily
  async ({ step }) => {
    // Trouver proxies expirant dans 24h
    // Pour chaque: vérifier subscription active
    // Si OK: renouveler via provider
    // Si KO: notifier user
  }
);
```

### 4. Daily Report (Daily à 8h)

```typescript
export const dailyReport = inngest.createFunction(
  { id: "daily-report" },
  { cron: "0 8 * * *" }, // 8 AM daily
  async ({ step }) => {
    const report = await step.run("generate-report", async () => ({
      newUsers: await countNewUsers(24),
      revenue: await sumRevenue(24),
      activeProxies: await countActiveProxies(),
      errors: await countErrors(24),
      providerHealth: await getProviderHealth(),
    }));

    await step.run("send-report", async () => {
      await sendDiscordEmbed({
        title: "📊 Daily Report",
        fields: [
          { name: "New Users", value: report.newUsers },
          { name: "Revenue", value: `€${report.revenue}` },
          // ...
        ],
      });
    });
  }
);
```

### 5. Cleanup Old Data (Weekly)

```typescript
export const weeklyCleanup = inngest.createFunction(
  { id: "weekly-cleanup" },
  { cron: "0 3 * * 0" }, // Sunday 3 AM
  async ({ step }) => {
    // Supprimer sessions expirées > 30j
    // Archiver logs > 90j
    // Nettoyer fichiers temp
    // Purger soft-deleted records > 60j
  }
);
```

---

## Alertes Automatiques

### Niveaux d'Alerte

| Niveau | Trigger | Action |
|--------|---------|--------|
| INFO | Événement normal | Log only |
| WARNING | Anomalie non critique | Discord + Log |
| ERROR | Problème impactant | Discord + Email + Log |
| CRITICAL | Service down | Discord + Email + SMS + Log |

### Conditions d'Alerte

```typescript
const alertConditions = [
  {
    name: "provider_all_down",
    condition: () => allProvidersDown(),
    level: "CRITICAL",
    message: "Tous les providers sont down!",
  },
  {
    name: "high_error_rate",
    condition: () => errorRate() > 0.05, // 5%
    level: "ERROR",
    message: "Taux d'erreur élevé",
  },
  {
    name: "payment_failures",
    condition: () => paymentFailureRate() > 0.1, // 10%
    level: "WARNING",
    message: "Taux d'échec paiement élevé",
  },
  {
    name: "low_proxy_stock",
    condition: () => availableProxies() < 100,
    level: "WARNING",
    message: "Stock de proxies bas",
  },
];
```

---

## Vérifications Sans Intervention

### Ce que le système fait automatiquement:

| Check | Fréquence | Action si problème |
|-------|-----------|-------------------|
| Provider API health | 5 min | Switch failover |
| Database connectivity | 1 min | Alert + retry |
| Stripe webhook sync | 1 hour | Reconciliation auto |
| SSL certificate expiry | Daily | Alert 30j avant |
| Disk space | 6 hours | Alert si < 20% |
| Memory usage | 5 min | Alert si > 80% |
| Proxy expirations | Daily | Renew ou notify |
| Failed payments | Hourly | Retry ou suspend |

### Self-Healing

```typescript
// Exemple: Auto-failover provider
async function provisionProxy(request: ProxyRequest) {
  const providers = await getHealthyProviders();

  for (const provider of providers) {
    try {
      return await provider.createProxy(request);
    } catch (error) {
      logProviderError(provider, error);
      // Continue to next provider
    }
  }

  // All failed
  await alertCritical("All providers failed to provision");
  throw new Error("No healthy providers available");
}
```

---

## Scripts Utilitaires

### Check système complet

```bash
#!/bin/bash
# scripts/system-check.sh

echo "=== ProxyHub System Check ==="

# Database
echo -n "Database: "
curl -s http://localhost:3000/api/health/db && echo "OK" || echo "FAIL"

# Providers
echo -n "Smartproxy: "
curl -s http://localhost:3000/api/health/smartproxy && echo "OK" || echo "FAIL"

echo -n "PrivateProxy: "
curl -s http://localhost:3000/api/health/privateproxy && echo "OK" || echo "FAIL"

# Stripe
echo -n "Stripe: "
curl -s http://localhost:3000/api/health/stripe && echo "OK" || echo "FAIL"

# Queue
echo -n "Inngest: "
curl -s http://localhost:3000/api/health/inngest && echo "OK" || echo "FAIL"

echo "=== End Check ==="
```

### Backup manuel

```bash
#!/bin/bash
# scripts/backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups/$DATE"

mkdir -p $BACKUP_DIR

# Database
pg_dump $DATABASE_URL > "$BACKUP_DIR/database.sql"

# .env (encrypted)
gpg --symmetric --cipher-algo AES256 -o "$BACKUP_DIR/env.gpg" .env.local

# Upload to S3/B2 (optional)
# aws s3 cp $BACKUP_DIR s3://proxyhub-backups/$DATE/ --recursive

echo "Backup complete: $BACKUP_DIR"
```
