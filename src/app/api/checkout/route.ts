/**
 * Checkout API - Creates Stripe Checkout Session
 *
 * POST /api/checkout - Create checkout session for subscription
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";
import { stripe, getOrCreateCustomer } from "@/lib/stripe";
import { calculatePricing } from "@/lib/pricing";
import { BillingCycle } from "@prisma/client";
import { withRateLimit } from "@/lib/rate-limit";

// Input validation schema
const checkoutSchema = z.object({
  productSlug: z.string().min(1, "Product slug is required").max(100),
  quantity: z.number().int().min(1).max(1000).default(1),
  billingCycle: z.enum(["monthly", "quarterly", "semiannual", "yearly"]).default("monthly"),
});

export async function POST(request: NextRequest) {
  // Rate limit: 10 requests per minute per IP
  const rateLimitResponse = await withRateLimit(request, "checkout");
  if (rateLimitResponse) return rateLimitResponse;

  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    // Validate input
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const { productSlug, quantity, billingCycle } = parsed.data;

    // Get product from database
    const product = await db.product.findUnique({
      where: { slug: productSlug },
    });

    if (!product || !product.active) {
      return errorResponse("Product not found or not available", 404);
    }

    // Map billing cycle string to enum
    const cycleMap: Record<string, BillingCycle> = {
      monthly: "MONTHLY",
      quarterly: "QUARTERLY",
      semiannual: "SEMIANNUAL",
      yearly: "YEARLY",
    };
    const cycle = cycleMap[billingCycle];

    // Calculate pricing
    const pricing = calculatePricing({
      basePrice: Number(product.priceMonthly),
      quantity,
      billingCycle: cycle,
      volumeDiscounts: product.volumeDiscounts as Record<string, number> | null,
      periodDiscounts: product.periodDiscounts as Record<string, number> | null,
    });

    // Get or create Stripe customer
    const customer = await getOrCreateCustomer({
      userId: user!.id,
      email: user!.email,
      name: user!.name || undefined,
    });

    // Update user with Stripe customer ID if not set
    const dbUser = await db.user.findUnique({
      where: { id: user!.id },
    });

    if (dbUser && !dbUser.stripeCustomerId) {
      await db.user.update({
        where: { id: user!.id },
        data: { stripeCustomerId: customer.id },
      });
    }

    // Determine billing interval for Stripe
    const intervalConfig: Record<string, { interval: "month" | "year"; count: number }> = {
      monthly: { interval: "month", count: 1 },
      quarterly: { interval: "month", count: 3 },
      semiannual: { interval: "month", count: 6 },
      yearly: { interval: "year", count: 1 },
    };

    const { interval, count: intervalCount } = intervalConfig[billingCycle];

    // Create Stripe Checkout Session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer: customer.id,
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `${product.name} x${quantity}`,
              description: product.description || undefined,
              metadata: {
                productId: product.id,
                productSlug: product.slug,
              },
            },
            unit_amount: Math.round(pricing.totalPrice * 100), // Convert to cents
            recurring: {
              interval,
              interval_count: intervalCount,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/subscriptions?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/subscriptions?canceled=true`,
      metadata: {
        userId: user!.id,
        productId: product.id,
        productSlug: product.slug,
        quantity: quantity.toString(),
        billingCycle,
        unitPrice: pricing.unitPrice.toFixed(2),
        totalPrice: pricing.totalPrice.toFixed(2),
        discountPercent: pricing.totalDiscountPercent.toFixed(2),
      },
      subscription_data: {
        metadata: {
          userId: user!.id,
          productId: product.id,
          productSlug: product.slug,
          quantity: quantity.toString(),
          billingCycle,
          unitPrice: pricing.unitPrice.toFixed(2),
          totalPrice: pricing.totalPrice.toFixed(2),
          discountPercent: pricing.totalDiscountPercent.toFixed(2),
        },
      },
    });

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return errorResponse("Failed to create checkout session", 500);
  }
}
