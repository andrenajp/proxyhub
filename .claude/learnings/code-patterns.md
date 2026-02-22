# Code Patterns - Learnings

## Patterns à Utiliser

### TypeScript
- Toujours utiliser `strict: true`
- Préférer `type` à `interface` pour les DTOs
- Utiliser Zod pour validation runtime
- Éviter `any`, utiliser `unknown` si nécessaire

### Next.js
- App Router (pas Pages Router)
- Server Components par défaut
- "use client" uniquement si interactivité
- Server Actions pour mutations simples

### Prisma
- Utiliser `@map` pour noms de tables snake_case
- Transactions pour opérations multi-tables
- Soft delete avec `deletedAt` plutôt que suppression

### API Design
- tRPC pour API interne (type-safe)
- REST classique pour webhooks externes
- Toujours valider inputs avec Zod
- Retourner des erreurs structurées

---

## Patterns à Éviter

### Anti-patterns détectés
| Pattern | Problème | Solution |
|---------|----------|----------|
| - | - | - |

<!-- Sera rempli au fur et à mesure -->

---

## Snippets Réutilisables

### Error Handling tRPC
```typescript
import { TRPCError } from '@trpc/server';

throw new TRPCError({
  code: 'NOT_FOUND',
  message: 'Resource not found',
});
```

### Prisma Transaction
```typescript
await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: {...} });
  await tx.subscription.create({ data: { userId: user.id, ... } });
  return user;
});
```

### Zod Validation
```typescript
import { z } from 'zod';

const CreateProxySchema = z.object({
  type: z.enum(['residential', 'datacenter']),
  country: z.string().length(2),
  quantity: z.number().min(1).max(100),
});
```
