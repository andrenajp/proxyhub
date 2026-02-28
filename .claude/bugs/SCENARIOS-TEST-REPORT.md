# Rapport de Test des Scénarios Utilisateur

## Date: 2026-02-23

---

## SCÉNARIO 1: Nouveau Client - Achat Réussi ✅

### Description
Un visiteur découvre le site, choisit un plan et finalise son paiement.

### Flux Attendu
1. Visiteur → /pricing → Sélectionne "Residential Rotating Pro"
2. Clic "Configure Plan" → /subscriptions
3. Choisit quantité (10 GB) + période (Quarterly)
4. Clic "Subscribe" → Redirection Stripe Checkout
5. Paiement réussi → Retour /subscriptions?success=true
6. Webhook `checkout.session.completed` déclenché
7. Subscription créée (status: ACTIVE)
8. Proxies provisionnés automatiquement
9. Client voit ses proxies dans /proxies

### Comportement Actuel: ✅ CONFORME
- Checkout fonctionne
- Webhook crée la subscription
- Proxies provisionnés via Smartproxy API
- Client peut voir ses credentials

### Problèmes Identifiés
| Issue | Sévérité | Description |
|-------|----------|-------------|
| Prix non stocké | HIGH | `unitPrice`, `totalPrice`, `discountPercent` non sauvegardés dans la subscription. Perte de traçabilité. |
| Pas de Transaction | HIGH | Aucun enregistrement dans `transactions` table. Historique paiements perdu. |

---

## SCÉNARIO 2: Renouvellement Réussi ✅

### Description
Le renouvellement automatique d'un abonnement mensuel.

### Flux Attendu
1. J-1 avant expiration: Stripe tente le prélèvement
2. Paiement réussi
3. Webhook `invoice.paid` déclenché
4. `currentPeriodEnd` étendu d'1 mois
5. Status reste ACTIVE
6. Proxies continuent à fonctionner

### Comportement Actuel: ✅ CONFORME (partiellement)
```typescript
// Webhook handler actuel (ligne 160-198)
async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // ✅ Étend la période correctement
  // ✅ Remet status à ACTIVE
  // ❌ Ne crée pas de Transaction
  // ❌ N'envoie pas d'email de confirmation
}
```

### Problèmes Identifiés
| Issue | Sévérité | Description |
|-------|----------|-------------|
| Pas de Transaction | HIGH | Payment réussi non loggé. Client ne peut pas voir son historique. |
| Pas de notification | MEDIUM | Aucun email "Renouvellement réussi". |

---

## SCÉNARIO 3: Échec de Paiement Initial ⚠️

### Description
Un client essaie de s'abonner mais son paiement échoue (carte refusée).

### Flux Attendu
1. Client sur Stripe Checkout
2. Entre ses informations de carte
3. Paiement refusé
4. Stripe affiche erreur
5. Client reste sur Checkout (pas de subscription créée)

### Comportement Actuel: ✅ CONFORME
- Pas de webhook `checkout.session.completed` si paiement échoue
- Pas de subscription créée
- Client peut réessayer sur Stripe

---

## SCÉNARIO 4: Échec de Renouvellement 🔴 CRITIQUE

### Description
Le renouvellement automatique échoue (carte expirée, fonds insuffisants).

### Flux Attendu
1. Stripe tente le prélèvement → Échec
2. Status → PAST_DUE
3. **Proxies suspendus** (grace period optionnelle)
4. Email au client "Paiement échoué, mettez à jour votre carte"
5. Stripe retry automatique (1, 3, 5 jours)
6. Si retry OK → Status → ACTIVE, proxies réactivés
7. Si échecs répétés → Status → CANCELED

### Comportement Actuel: 🔴 NON CONFORME
```typescript
// Webhook handler actuel (ligne 200-217)
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  // ✅ Met status à PAST_DUE
  // ❌ NE SUSPEND PAS LES PROXIES
  // ❌ N'envoie pas d'email
  // ❌ Ne crée pas de Transaction (échec)
}
```

### Impact Business
| Risque | Description |
|--------|-------------|
| Perte de revenus | Client continue à utiliser le service gratuitement pendant la période PAST_DUE |
| Abus potentiel | Clients malveillants peuvent intentionnellement laisser échouer leur carte |
| Coût Smartproxy | On paie les proxies chez le fournisseur mais le client ne paie pas |

### Correction Requise
```typescript
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscription = await db.subscription.findFirst({...});

  if (subscription) {
    // 1. Mettre à jour le status
    await db.subscription.update({
      where: { id: subscription.id },
      data: { status: "PAST_DUE" },
    });

    // 2. SUSPENDRE LES PROXIES 🔴 MANQUANT
    await db.proxy.updateMany({
      where: { subscriptionId: subscription.id },
      data: { status: "SUSPENDED" },
    });

    // 3. Créer Transaction (échec) 🔴 MANQUANT
    await db.transaction.create({
      data: {
        userId: subscription.userId,
        subscriptionId: subscription.id,
        amount: invoice.amount_due / 100,
        currency: invoice.currency.toUpperCase(),
        status: "FAILED",
        type: "SUBSCRIPTION_PAYMENT",
        stripeInvoiceId: invoice.id,
      },
    });

    // 4. Envoyer email 🔴 MANQUANT
    // await sendPaymentFailedEmail(subscription.userId, invoice);
  }
}
```

---

## SCÉNARIO 5: Retry Réussi Après Échec ⚠️

### Description
Le paiement échoue initialement mais réussit lors d'un retry Stripe.

### Flux Attendu
1. Premier prélèvement → Échec
2. Webhook `invoice.payment_failed` → Status PAST_DUE
3. Proxies suspendus
4. J+3: Stripe retry → Succès
5. Webhook `invoice.paid` → Status ACTIVE
6. **Proxies réactivés**
7. Email "Paiement réussi, service rétabli"

### Comportement Actuel: ⚠️ PARTIELLEMENT CONFORME
```typescript
// handleInvoicePaid remet bien le status à ACTIVE
// MAIS ne réactive pas les proxies suspendus!
```

### Problème
Les proxies restent SUSPENDED même après paiement réussi.

### Correction Requise
```typescript
async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // ... code existant ...

  await db.subscription.update({
    where: { id: subscription.id },
    data: {
      status: "ACTIVE",
      currentPeriodEnd: newEndDate,
    },
  });

  // RÉACTIVER LES PROXIES 🔴 MANQUANT
  await db.proxy.updateMany({
    where: {
      subscriptionId: subscription.id,
      status: "SUSPENDED",
    },
    data: { status: "ACTIVE" },
  });
}
```

---

## SCÉNARIO 6: Annulation par le Client ✅

### Description
Un client décide d'annuler son abonnement.

### Flux Attendu
1. Client → /subscriptions → Clic "Cancel"
2. API PATCH /api/subscriptions/[id] avec action "cancel"
3. Proxies supprimés de Smartproxy
4. Proxies supprimés de la DB
5. Status → CANCELED
6. Accès immédiatement révoqué

### Comportement Actuel: ✅ CONFORME
```typescript
// api/subscriptions/[id]/route.ts - action cancel
// ✅ Appelle smartproxy.deleteSubUser()
// ✅ Supprime les proxies de la DB
// ✅ Met status CANCELED
```

### Note
L'annulation est **immédiate**, pas à la fin de la période payée.
C'est un choix business à valider avec le client.

---

## SCÉNARIO 7: Client met à jour sa carte ⚠️

### Description
Après un échec de paiement, le client met à jour sa carte via le portail.

### Flux Attendu
1. Client → /subscriptions → "Manage Billing"
2. Portail Stripe → Met à jour carte
3. Stripe effectue le prélèvement en attente
4. Webhook `invoice.paid`
5. Status → ACTIVE
6. Proxies réactivés

### Comportement Actuel: ⚠️ PARTIELLEMENT CONFORME
- Le portail Stripe fonctionne
- Le paiement est relancé automatiquement
- MAIS les proxies ne sont pas réactivés (même problème que Scénario 5)

---

## SCÉNARIO 8: Subscription Supprimée par Stripe 🔴

### Description
Après plusieurs échecs, Stripe supprime automatiquement l'abonnement.

### Flux Attendu
1. 4+ échecs de paiement consécutifs
2. Stripe → Webhook `customer.subscription.deleted`
3. Status → CANCELED
4. Proxies suspendus
5. **Proxies déprovisionné de Smartproxy**
6. Email "Votre abonnement a été annulé"

### Comportement Actuel: ⚠️ PARTIELLEMENT CONFORME
```typescript
async function handleSubscriptionDeleted(stripeSubscription) {
  // ✅ Status → CANCELED
  // ✅ Proxies → SUSPENDED
  // ❌ NE SUPPRIME PAS de Smartproxy (coût continue!)
  // ❌ Pas d'email
}
```

### Impact Business
| Risque | Description |
|--------|-------------|
| Fuite de coûts | Les sub-users Smartproxy restent actifs = on continue à payer |
| Resources orphelines | Proxies suspendus mais pas nettoyés |

---

## SCÉNARIO 9: Double Webhook (Idempotence) ✅

### Description
Stripe renvoie le même webhook deux fois (retry après timeout).

### Flux Attendu
1. Webhook `checkout.session.completed` reçu
2. Subscription créée
3. Même webhook renvoyé (retry)
4. Détection de doublon
5. Pas de deuxième subscription

### Comportement Actuel: ✅ CONFORME
```typescript
// handleCheckoutCompleted - ligne 85-93
const existingSubscription = await db.subscription.findFirst({
  where: { stripeSubscriptionId: session.subscription as string },
});

if (existingSubscription) {
  console.log("Subscription already exists for session:", session.id);
  return; // ✅ Idempotent
}
```

---

## SCÉNARIO 10: Pause/Resume ⚠️

### Description
Client met son abonnement en pause puis le reprend.

### Flux Attendu - Pause
1. Client → PATCH /api/subscriptions/[id] action "pause"
2. Status → PAUSED
3. Proxies → SUSPENDED
4. Prélèvements Stripe en pause

### Comportement Actuel - Pause: ⚠️ NON CONFORME
```typescript
// Action pause actuelle
if (action === "pause") {
  await db.subscription.update({
    where: { id: subscription.id },
    data: { status: "PAUSED" },
  });
  // ❌ Proxies NON suspendus!
  // ❌ Stripe NON mis en pause!
}
```

### Flux Attendu - Resume
1. Client → PATCH /api/subscriptions/[id] action "resume"
2. Status → ACTIVE
3. Proxies → ACTIVE
4. Prélèvements Stripe reprennent

### Comportement Actuel - Resume: ⚠️ NON CONFORME
```typescript
// Action resume actuelle
if (action === "resume") {
  await db.subscription.update({
    where: { id: subscription.id },
    data: { status: "ACTIVE" },
  });
  // ❌ Proxies NON réactivés!
  // ❌ Stripe NON repris!
}
```

---

## RÉSUMÉ DES BUGS CRITIQUES

| # | Scénario | Bug | Sévérité | Impact |
|---|----------|-----|----------|--------|
| 1 | Échec renouvellement | Proxies non suspendus | 🔴 CRITIQUE | Service gratuit après échec paiement |
| 2 | Retry réussi | Proxies non réactivés | 🔴 CRITIQUE | Client payant sans service |
| 3 | Subscription supprimée | Pas de cleanup Smartproxy | HIGH | Coûts orphelins |
| 4 | Transactions | Aucun historique créé | HIGH | Pas d'audit trail |
| 5 | Pause | Proxies toujours actifs | MEDIUM | Incohérence |
| 6 | Resume | Proxies pas réactivés | MEDIUM | Incohérence |
| 7 | Notifications | Aucun email envoyé | MEDIUM | Mauvaise UX |

---

## ACTIONS CORRECTIVES PRIORITAIRES

### P0 - Immédiat ✅ CORRIGÉ
1. ✅ Suspendre les proxies sur `invoice.payment_failed`
2. ✅ Réactiver les proxies sur `invoice.paid`

### P1 - Cette semaine ✅ CORRIGÉ
3. ✅ Créer des Transactions pour chaque paiement (succès + échec)
4. ✅ Supprimer les sub-users Smartproxy sur `subscription.deleted`
5. ✅ Stocker unitPrice, totalPrice, discountPercent dans la subscription

### P2 - Prochaine sprint
6. Implémenter pause/resume correctement avec Stripe
7. Ajouter système de notifications email (Resend/SendGrid)
8. Dashboard admin pour monitoring des paiements échoués

---

## CORRECTIONS APPLIQUÉES (2026-02-23)

### 1. `handlePaymentFailed` - Ligne 200+
- ✅ Suspend les proxies (status → SUSPENDED)
- ✅ Crée une Transaction avec status FAILED
- TODO: Notification email

### 2. `handleInvoicePaid` - Ligne 160+
- ✅ Réactive les proxies suspendus (status → ACTIVE)
- ✅ Crée une Transaction avec status SUCCEEDED

### 3. `handleSubscriptionDeleted` - Ligne 247+
- ✅ Supprime les sub-users de Smartproxy
- ✅ Supprime les proxies de la DB (pas juste suspend)
- ✅ Met canceledAt timestamp

### 4. `handleCheckoutCompleted` - Ligne 77+
- ✅ Stocke unitPrice, totalPrice, discountPercent
- ✅ Crée une Transaction initiale

### 5. `/api/checkout` - Metadata
- ✅ Passe les infos de prix via metadata Stripe
