/**
 * Stripe Webhook Handler
 *
 * POST /api/webhooks/stripe - Handle Stripe webhook events
 */

import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { z } from "zod";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { getProvider } from "@/lib/providers";
import { BillingCycle } from "@prisma/client";
import {
  sendEmail,
  subscriptionConfirmedEmail,
  paymentFailedEmail,
  serviceRestoredEmail,
  subscriptionCancelledEmail,
  renewalSuccessEmail,
} from "@/lib/email";
import { encrypt, isEncryptionEnabled } from "@/lib/encryption";
import {
  logWebhook,
  markProcessing,
  markSucceeded,
  markFailed,
  markSkipped,
} from "@/lib/webhook-logger";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// =====================================================
// ZOD SCHEMAS FOR STRIPE EVENT VALIDATION
// =====================================================

// Checkout session metadata that we expect
const CheckoutSessionSchema = z.object({
  id: z.string(),
  subscription: z.string().nullable(),
  metadata: z.object({
    userId: z.string(),
    productId: z.string(),
    productSlug: z.string().optional(),
    quantity: z.string(),
    billingCycle: z.string(),
    unitPrice: z.string().optional(),
    totalPrice: z.string().optional(),
    discountPercent: z.string().optional(),
  }).nullable(),
});

// Invoice schema
const InvoiceSchema = z.object({
  id: z.string(),
  subscription: z.string().nullable(),
  amount_paid: z.number().optional(),
  amount_due: z.number().optional(),
  currency: z.string().optional(),
  customer: z.union([z.string(), z.object({ id: z.string() })]).optional(),
});

// Subscription schema
const SubscriptionSchema = z.object({
  id: z.string(),
  status: z.string(),
  metadata: z.record(z.string()).optional(),
  customer: z.union([z.string(), z.object({ id: z.string() })]).optional(),
});

// Helper to safely parse and validate event data
function parseCheckoutSession(data: unknown) {
  const result = CheckoutSessionSchema.safeParse(data);
  if (!result.success) {
    console.error("Invalid checkout session data:", result.error.errors);
    return null;
  }
  return result.data;
}

function parseInvoice(data: unknown) {
  const result = InvoiceSchema.safeParse(data);
  if (!result.success) {
    console.error("Invalid invoice data:", result.error.errors);
    return null;
  }
  return result.data;
}

function parseSubscription(data: unknown) {
  const result = SubscriptionSchema.safeParse(data);
  if (!result.success) {
    console.error("Invalid subscription data:", result.error.errors);
    return null;
  }
  return result.data;
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");
  const ip = headersList.get("x-forwarded-for") || headersList.get("x-real-ip") || "unknown";
  const userAgent = headersList.get("user-agent") || undefined;

  if (!signature) {
    // Log failed attempt (no signature)
    await logWebhook({
      source: "stripe",
      eventType: "unknown",
      ip,
      userAgent,
      payload: { error: "No signature provided" },
    }).then((id) => markFailed(id, "No signature provided"));

    return NextResponse.json(
      { error: "No signature provided" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    // Log signature verification failure
    const logId = await logWebhook({
      source: "stripe",
      eventType: "signature_failed",
      ip,
      userAgent,
    });
    await markFailed(logId, err instanceof Error ? err.message : "Invalid signature");

    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  // Log the webhook event
  const logId = await logWebhook({
    source: "stripe",
    eventType: event.type,
    eventId: event.id,
    ip,
    userAgent,
    payload: event.data.object,
  });

  await markProcessing(logId);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = parseCheckoutSession(event.data.object);
        if (!session) {
          await markSkipped(logId, "Failed to parse checkout session");
          break;
        }
        await handleCheckoutCompleted(session);
        await markSucceeded(logId, {
          userId: session.metadata?.userId,
          subscriptionId: session.subscription || undefined,
        });
        break;
      }

      case "invoice.paid": {
        const invoice = parseInvoice(event.data.object);
        if (!invoice) {
          await markSkipped(logId, "Failed to parse invoice");
          break;
        }
        await handleInvoicePaid(invoice);
        await markSucceeded(logId, { subscriptionId: invoice.subscription || undefined });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = parseInvoice(event.data.object);
        if (!invoice) {
          await markSkipped(logId, "Failed to parse invoice");
          break;
        }
        await handlePaymentFailed(invoice);
        await markSucceeded(logId, { subscriptionId: invoice.subscription || undefined });
        break;
      }

      case "customer.subscription.updated": {
        const subscription = parseSubscription(event.data.object);
        if (!subscription) {
          await markSkipped(logId, "Failed to parse subscription");
          break;
        }
        await handleSubscriptionUpdated(subscription);
        await markSucceeded(logId, { subscriptionId: subscription.id });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = parseSubscription(event.data.object);
        if (!subscription) {
          await markSkipped(logId, "Failed to parse subscription");
          break;
        }
        await handleSubscriptionDeleted(subscription);
        await markSucceeded(logId, { subscriptionId: subscription.id });
        break;
      }

      default:
        await markSkipped(logId, `Unhandled event type: ${event.type}`);
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    // Log the failure with alert if threshold exceeded
    await markFailed(logId, error instanceof Error ? error : "Unknown error");

    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

// Type aliases from Zod schemas
type ValidatedCheckoutSession = z.infer<typeof CheckoutSessionSchema>;
type ValidatedInvoice = z.infer<typeof InvoiceSchema>;
type ValidatedSubscription = z.infer<typeof SubscriptionSchema>;

async function handleCheckoutCompleted(session: ValidatedCheckoutSession) {
  const metadata = session.metadata;

  if (!metadata || !metadata.userId || !metadata.productId) {
    console.error("Missing metadata in checkout session");
    return;
  }

  const {
    userId,
    productId,
    quantity,
    billingCycle,
    unitPrice,
    totalPrice,
    discountPercent,
  } = metadata;

  if (!userId || !productId) {
    console.error("Missing required metadata fields");
    return;
  }

  // Idempotency check - prevent duplicate subscription creation
  const existingSubscription = await db.subscription.findFirst({
    where: { stripeSubscriptionId: session.subscription as string },
  });

  if (existingSubscription) {
    console.log("Subscription already exists for session:", session.id);
    return;
  }

  const product = await db.product.findUnique({
    where: { id: productId },
    include: {
      providers: {
        include: { provider: true },
        orderBy: { priority: "desc" },
      },
    },
  });

  if (!product) {
    console.error("Product not found:", productId);
    return;
  }

  const qty = parseInt(quantity || "1", 10);

  // Map billing cycle
  const cycleMap: Record<string, BillingCycle> = {
    monthly: "MONTHLY",
    quarterly: "QUARTERLY",
    semiannual: "SEMIANNUAL",
    yearly: "YEARLY",
  };
  const cycle = cycleMap[billingCycle || "monthly"] || "MONTHLY";

  // Calculate period dates
  const now = new Date();
  const endDate = new Date(now);
  switch (billingCycle) {
    case "quarterly":
      endDate.setMonth(endDate.getMonth() + 3);
      break;
    case "semiannual":
      endDate.setMonth(endDate.getMonth() + 6);
      break;
    case "yearly":
      endDate.setFullYear(endDate.getFullYear() + 1);
      break;
    default:
      endDate.setMonth(endDate.getMonth() + 1);
  }

  // Use Prisma transaction for atomic database operations
  const subscription = await db.$transaction(async (tx) => {
    // Create subscription in database with pricing info
    const newSubscription = await tx.subscription.create({
      data: {
        userId,
        productId: product.id,
        status: "PENDING_PROVISIONING", // Mark as pending until proxies are provisioned
        quantity: qty,
        billingCycle: cycle,
        currentPeriodStart: now,
        currentPeriodEnd: endDate,
        stripeSubscriptionId: session.subscription as string,
        unitPrice: unitPrice ? parseFloat(unitPrice) : Number(product.priceMonthly),
        totalPrice: totalPrice ? parseFloat(totalPrice) : Number(product.priceMonthly) * qty,
        discountPercent: discountPercent ? parseFloat(discountPercent) : 0,
      },
    });

    // Create initial transaction record
    await tx.transaction.create({
      data: {
        userId,
        subscriptionId: newSubscription.id,
        amount: totalPrice ? parseFloat(totalPrice) : Number(product.priceMonthly) * qty,
        currency: "EUR",
        status: "SUCCEEDED",
        type: "SUBSCRIPTION_PAYMENT",
        description: `Initial subscription for ${product.name}`,
      },
    });

    return newSubscription;
  });

  // Auto-provision proxies (outside transaction - external API call)
  let provisioningSuccess = false;
  if (product.providers[0]) {
    try {
      await provisionProxies(subscription.id, userId, product, product.providers[0].provider, qty);
      provisioningSuccess = true;
    } catch (error) {
      console.error("Provisioning failed, subscription marked for retry:", error);
      // Log for manual intervention or retry queue
      await db.subscription.update({
        where: { id: subscription.id },
        data: { status: "PROVISIONING_FAILED" },
      });
    }
  }

  // Update subscription status based on provisioning result
  if (provisioningSuccess) {
    await db.subscription.update({
      where: { id: subscription.id },
      data: { status: "ACTIVE" },
    });
  }

  // Send confirmation email
  const user = await db.user.findUnique({ where: { id: userId } });
  if (user?.email) {
    const emailContent = subscriptionConfirmedEmail(
      user.name || "Client",
      product.name,
      totalPrice ? parseFloat(totalPrice) : Number(product.priceMonthly) * qty,
      cycle
    );
    await sendEmail({
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html,
    });
  }

  console.log("Subscription created:", subscription.id);
}

async function handleInvoicePaid(invoice: ValidatedInvoice) {
  // Get subscription ID from the validated invoice
  const stripeSubId = invoice.subscription;

  if (!stripeSubId) return;

  const subscription = await db.subscription.findFirst({
    where: { stripeSubscriptionId: stripeSubId },
  });

  if (subscription) {
    const newEndDate = new Date(subscription.currentPeriodEnd);
    const wasRestored = subscription.status === "PAST_DUE";

    // Calculate renewal based on billing cycle
    switch (subscription.billingCycle) {
      case "QUARTERLY":
        newEndDate.setMonth(newEndDate.getMonth() + 3);
        break;
      case "SEMIANNUAL":
        newEndDate.setMonth(newEndDate.getMonth() + 6);
        break;
      case "YEARLY":
        newEndDate.setFullYear(newEndDate.getFullYear() + 1);
        break;
      default: // MONTHLY
        newEndDate.setMonth(newEndDate.getMonth() + 1);
    }

    // Use Prisma transaction for atomic database operations
    await db.$transaction(async (tx) => {
      // Update subscription status and period
      await tx.subscription.update({
        where: { id: subscription.id },
        data: {
          status: "ACTIVE",
          currentPeriodEnd: newEndDate,
        },
      });

      // Reactivate suspended proxies after successful payment
      await tx.proxy.updateMany({
        where: {
          subscriptionId: subscription.id,
          status: "SUSPENDED",
        },
        data: { status: "ACTIVE" },
      });

      // Create transaction record for audit trail
      await tx.transaction.create({
        data: {
          userId: subscription.userId,
          subscriptionId: subscription.id,
          amount: (invoice.amount_paid || 0) / 100,
          currency: (invoice.currency || "eur").toUpperCase(),
          status: "SUCCEEDED",
          type: "SUBSCRIPTION_PAYMENT",
          stripeInvoiceId: invoice.id,
          description: `Renewal for subscription ${subscription.id}`,
        },
      });
    });

    // Send email notification (outside transaction)
    const user = await db.user.findUnique({ where: { id: subscription.userId } });
    if (user?.email) {
      if (wasRestored) {
        const emailContent = serviceRestoredEmail(user.name || "Client");
        await sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });
      } else {
        // Regular renewal
        const emailContent = renewalSuccessEmail(
          user.name || "Client",
          (invoice.amount_paid || 0) / 100,
          newEndDate
        );
        await sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });
      }
    }

    console.log("Subscription renewed:", subscription.id);
  }
}

async function handlePaymentFailed(invoice: ValidatedInvoice) {
  const stripeSubId = invoice.subscription;

  if (!stripeSubId) return;

  const subscription = await db.subscription.findFirst({
    where: { stripeSubscriptionId: stripeSubId },
  });

  if (subscription) {
    // Update subscription status to PAST_DUE
    await db.subscription.update({
      where: { id: subscription.id },
      data: { status: "PAST_DUE" },
    });

    // CRITICAL: Suspend all proxies to prevent free service usage
    await db.proxy.updateMany({
      where: {
        subscriptionId: subscription.id,
        status: "ACTIVE",
      },
      data: { status: "SUSPENDED" },
    });

    // Create failed transaction record for audit trail
    await db.transaction.create({
      data: {
        userId: subscription.userId,
        subscriptionId: subscription.id,
        amount: (invoice.amount_due || 0) / 100,
        currency: (invoice.currency || "eur").toUpperCase(),
        status: "FAILED",
        type: "SUBSCRIPTION_PAYMENT",
        stripeInvoiceId: invoice.id,
        description: `Payment failed for subscription ${subscription.id}`,
      },
    });

    // Send payment failed email - CRITICAL for customer awareness
    const user = await db.user.findUnique({ where: { id: subscription.userId } });
    if (user?.email) {
      const emailContent = paymentFailedEmail(
        user.name || "Client",
        (invoice.amount_due || 0) / 100
      );
      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
      });
    }

    console.log("Payment failed for subscription:", subscription.id, "- Proxies suspended, email sent");
  }
}

async function handleSubscriptionUpdated(stripeSubscription: ValidatedSubscription) {
  const subscription = await db.subscription.findFirst({
    where: { stripeSubscriptionId: stripeSubscription.id },
  });

  if (subscription) {
    const statusMap: Record<string, "ACTIVE" | "CANCELED" | "PENDING" | "PAST_DUE" | "UNPAID" | "PAUSED"> = {
      active: "ACTIVE",
      past_due: "PAST_DUE",
      canceled: "CANCELED",
      unpaid: "UNPAID",
      incomplete: "PENDING",
      incomplete_expired: "CANCELED",
      trialing: "ACTIVE",
      paused: "PAUSED",
    };

    const newStatus = statusMap[stripeSubscription.status] || "ACTIVE";

    await db.subscription.update({
      where: { id: subscription.id },
      data: { status: newStatus },
    });

    console.log("Subscription updated:", subscription.id, "->", newStatus);
  }
}

async function handleSubscriptionDeleted(stripeSubscription: ValidatedSubscription) {
  const subscription = await db.subscription.findFirst({
    where: { stripeSubscriptionId: stripeSubscription.id },
  });

  if (subscription) {
    // Get all proxies for this subscription
    const proxies = await db.proxy.findMany({
      where: { subscriptionId: subscription.id },
      include: { provider: true },
    });

    // Deprovision from Smartproxy to stop cost leakage
    const smartproxy = getProvider("smartproxy");
    for (const proxy of proxies) {
      if (proxy.username && proxy.provider.name === "Smartproxy") {
        try {
          await smartproxy.deleteSubUser(proxy.username);
          console.log("Deprovisioned proxy from Smartproxy:", proxy.username);
        } catch (err) {
          console.error("Failed to deprovision proxy:", proxy.username, err);
          // Continue with other proxies even if one fails
        }
      }
    }

    // Delete proxies from database (not just suspend)
    await db.proxy.deleteMany({
      where: { subscriptionId: subscription.id },
    });

    // Update subscription status
    await db.subscription.update({
      where: { id: subscription.id },
      data: {
        status: "CANCELED",
        canceledAt: new Date(),
      },
    });

    // Send cancellation email
    const user = await db.user.findUnique({ where: { id: subscription.userId } });
    if (user?.email) {
      const emailContent = subscriptionCancelledEmail(
        user.name || "Client",
        "Annulation automatique après échecs de paiement"
      );
      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
      });
    }

    console.log("Subscription cancelled and proxies deprovisioned:", subscription.id);
  }
}

async function provisionProxies(
  subscriptionId: string,
  userId: string,
  product: { id: string; slug: string; proxyType: string; sessionType: string; ipCount: number; bandwidth: number | null },
  provider: { id: string; name: string; apiEndpoint: string },
  quantity: number
) {
  const proxiesToCreate = product.ipCount * quantity;

  const productTypeMap: Record<string, "DYNAMIC_RESIDENTIAL_TRAFFIC" | "STATIC_DATACENTER_IP" | "STATIC_RESIDENTIAL_IP"> = {
    RESIDENTIAL: product.sessionType === "STICKY" ? "STATIC_RESIDENTIAL_IP" : "DYNAMIC_RESIDENTIAL_TRAFFIC",
    DATACENTER: "STATIC_DATACENTER_IP",
    ISP: "STATIC_RESIDENTIAL_IP",
    MOBILE: "DYNAMIC_RESIDENTIAL_TRAFFIC",
  };

  try {
    const smartproxy = getProvider("smartproxy");

    for (let i = 0; i < proxiesToCreate; i++) {
      const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
      const randomStr = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const username = `u${randomStr(6)}${Date.now().toString(36)}`;
      const password = `p${randomStr(11)}`;

      if (provider.name === "Smartproxy") {
        await smartproxy.createSubUser({
          username,
          password,
          trafficLimitGB: product.bandwidth
            ? Math.ceil(product.bandwidth / proxiesToCreate)
            : undefined,
          productType: productTypeMap[product.proxyType] || "DYNAMIC_RESIDENTIAL_TRAFFIC",
          remark: `user:${userId.slice(0, 8)}|sub:${subscriptionId.slice(0, 8)}|prod:${product.slug}`,
        });
      }

      // Encrypt password before storing in database
      const encryptedPassword = isEncryptionEnabled() ? encrypt(password) : password;

      await db.proxy.create({
        data: {
          userId,
          providerId: provider.id,
          subscriptionId,
          externalProxyId: username,
          type: product.proxyType as "RESIDENTIAL" | "DATACENTER" | "MOBILE" | "ISP",
          host: provider.apiEndpoint.replace("api.", "gate."),
          port: 7000,
          username,
          password: encryptedPassword,
          protocol: "HTTP",
          status: "ACTIVE",
          bandwidthLimit: product.bandwidth
            ? BigInt(Math.ceil((product.bandwidth * 1024 * 1024 * 1024) / proxiesToCreate))
            : null,
        },
      });
    }

    console.log(`Provisioned ${proxiesToCreate} proxies for subscription ${subscriptionId}`);
  } catch (error) {
    console.error("Failed to provision proxies:", error);
    throw error;
  }
}
