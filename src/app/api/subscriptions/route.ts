/**
 * Subscriptions API
 *
 * GET /api/subscriptions - List user's subscriptions
 * POST /api/subscriptions - Create a new subscription (for testing without Stripe)
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const subscriptions = await db.subscription.findMany({
      where: { userId: user!.id },
      include: {
        product: {
          include: {
            providers: {
              include: { provider: true },
            },
          },
        },
        proxies: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Add computed fields
    const enriched = subscriptions.map((sub) => ({
      ...sub,
      proxiesCount: sub.proxies.length,
      activeProxiesCount: sub.proxies.filter((p) => p.status === "ACTIVE").length,
      maxProxies: sub.product.ipCount,
    }));

    return NextResponse.json(enriched);
  } catch (err) {
    console.error("Error fetching subscriptions:", err);
    return errorResponse("Failed to fetch subscriptions", 500);
  }
}

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const { productId, billingCycle = "MONTHLY" } = await request.json();

    if (!productId) {
      return errorResponse("productId is required", 400);
    }

    // Get product
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.active) {
      return errorResponse("Product not found or not available", 404);
    }

    // Calculate period dates
    const now = new Date();
    const endDate = new Date(now);

    if (billingCycle === "YEARLY") {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    // Create subscription (without payment for testing)
    const subscription = await db.subscription.create({
      data: {
        userId: user!.id,
        productId,
        status: "ACTIVE",
        billingCycle,
        currentPeriodStart: now,
        currentPeriodEnd: endDate,
        cancelAtPeriodEnd: false,
      },
      include: {
        product: {
          include: {
            providers: {
              include: { provider: true },
            },
          },
        },
      },
    });

    return NextResponse.json(subscription, { status: 201 });
  } catch (err) {
    console.error("Error creating subscription:", err);
    return errorResponse("Failed to create subscription", 500);
  }
}
