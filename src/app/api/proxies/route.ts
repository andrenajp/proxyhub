/**
 * Proxies API
 *
 * GET /api/proxies - List user's proxies
 * POST /api/proxies - Create a new proxy (provision from provider)
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";
import { getProvider } from "@/lib/providers";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const proxies = await db.proxy.findMany({
      where: { userId: user!.id },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
        subscription: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(proxies);
  } catch (err) {
    console.error("Error fetching proxies:", err);
    return errorResponse("Failed to fetch proxies", 500);
  }
}

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const { subscriptionId } = await request.json();

    if (!subscriptionId) {
      return errorResponse("subscriptionId is required", 400);
    }

    // Get subscription with product and provider
    const subscription = await db.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: user!.id,
        status: "ACTIVE",
      },
      include: {
        product: {
          include: {
            providers: {
              include: { provider: true },
              orderBy: { priority: "desc" },
            },
          },
        },
      },
    });

    if (!subscription) {
      return errorResponse("Subscription not found or not active", 404);
    }

    // Get primary provider for this product
    const productProvider = subscription.product.providers[0];
    if (!productProvider) {
      return errorResponse("No provider configured for this product", 500);
    }

    const provider = productProvider.provider;

    // Check proxy limit (based on ipCount)
    const existingProxies = await db.proxy.count({
      where: { subscriptionId },
    });

    if (existingProxies >= subscription.product.ipCount) {
      return errorResponse("Proxy limit reached for this subscription", 400);
    }

    // Generate credentials
    const username = `user_${user!.id.slice(0, 8)}_${Date.now()}`;
    const password = Math.random().toString(36).slice(-12);

    // Provision on provider (Smartproxy)
    if (provider.name === "Smartproxy") {
      const smartproxyAdapter = getProvider("smartproxy");
      await smartproxyAdapter.createSubUser(username, password);
    }

    // Create proxy in database
    const proxy = await db.proxy.create({
      data: {
        userId: user!.id,
        providerId: provider.id,
        subscriptionId,
        externalProxyId: username,
        type: subscription.product.proxyType,
        host: provider.apiEndpoint.replace("api.", "gate."),
        port: 7000,
        username,
        password,
        protocol: "HTTP",
        status: "ACTIVE",
        bandwidthLimit: subscription.product.bandwidth
          ? BigInt(subscription.product.bandwidth * 1024 * 1024 * 1024) // GB to bytes
          : null,
      },
      include: {
        provider: true,
        subscription: {
          include: { product: true },
        },
      },
    });

    return NextResponse.json(proxy, { status: 201 });
  } catch (err) {
    console.error("Error creating proxy:", err);
    return errorResponse("Failed to create proxy", 500);
  }
}
