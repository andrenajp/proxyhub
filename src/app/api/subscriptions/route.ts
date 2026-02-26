/**
 * Subscriptions API
 *
 * GET /api/subscriptions - List user's subscriptions
 * POST /api/subscriptions - Create a new subscription with auto-provisioning
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";
import { calculatePricing, type PricingResult } from "@/lib/pricing";
import { BillingCycle } from "@prisma/client";
import { getProvider } from "@/lib/providers";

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
    const { productId, billingCycle = "MONTHLY", quantity = 1 } = await request.json();

    if (!productId) {
      return errorResponse("productId is required", 400);
    }

    // Validate quantity
    if (quantity < 1 || quantity > 1000) {
      return errorResponse("Invalid quantity (must be 1-1000)", 400);
    }

    // Validate billing cycle
    const validCycles: BillingCycle[] = ["MONTHLY", "QUARTERLY", "SEMIANNUAL", "YEARLY"];
    if (!validCycles.includes(billingCycle)) {
      return errorResponse("Invalid billing cycle", 400);
    }

    // Get product
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.active) {
      return errorResponse("Product not found or not available", 404);
    }

    // Calculate pricing with discounts
    const pricing: PricingResult = calculatePricing({
      basePrice: Number(product.priceMonthly),
      quantity,
      billingCycle,
      volumeDiscounts: product.volumeDiscounts as Record<string, number> | null,
      periodDiscounts: product.periodDiscounts as Record<string, number> | null,
    });

    // Calculate period dates based on billing cycle
    const now = new Date();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + pricing.billingPeriodMonths);

    // Get product with providers
    const productWithProviders = await db.product.findUnique({
      where: { id: productId },
      include: {
        providers: {
          include: { provider: true },
          orderBy: { priority: "desc" },
        },
      },
    });

    if (!productWithProviders?.providers[0]) {
      return errorResponse("No provider configured for this product", 500);
    }

    const provider = productWithProviders.providers[0].provider;

    // Create subscription with calculated pricing
    const subscription = await db.subscription.create({
      data: {
        userId: user!.id,
        productId,
        quantity,
        unitPrice: pricing.unitPrice,
        totalPrice: pricing.totalPrice,
        discountPercent: pricing.totalDiscountPercent,
        status: "ACTIVE",
        billingCycle,
        currentPeriodStart: now,
        currentPeriodEnd: endDate,
        cancelAtPeriodEnd: false,
      },
    });

    // Auto-provision proxies based on ipCount
    const proxiesToCreate = product.ipCount * quantity;
    const createdProxies = [];

    // Product type mapping for Smartproxy
    const productTypeMap: Record<string, "DYNAMIC_RESIDENTIAL_TRAFFIC" | "STATIC_DATACENTER_IP" | "STATIC_RESIDENTIAL_IP"> = {
      RESIDENTIAL: product.sessionType === "STICKY" ? "STATIC_RESIDENTIAL_IP" : "DYNAMIC_RESIDENTIAL_TRAFFIC",
      DATACENTER: "STATIC_DATACENTER_IP",
      ISP: "STATIC_RESIDENTIAL_IP",
      MOBILE: "DYNAMIC_RESIDENTIAL_TRAFFIC",
    };

    for (let i = 0; i < proxiesToCreate; i++) {
      try {
        // Generate credentials
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        const randomStr = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        const username = `u${randomStr(6)}${Date.now().toString(36)}`;
        const password = `p${randomStr(11)}`;

        // Provision on Smartproxy
        if (provider.name === "Smartproxy") {
          const smartproxyAdapter = getProvider("smartproxy");
          await smartproxyAdapter.createSubUser({
            username,
            password,
            trafficLimitGB: product.bandwidth ? Math.ceil(product.bandwidth / proxiesToCreate) : undefined,
            productType: productTypeMap[product.proxyType] || "DYNAMIC_RESIDENTIAL_TRAFFIC",
            remark: `user:${user!.id.slice(0, 8)}|sub:${subscription.id.slice(0, 8)}|prod:${product.slug}`,
          });
        }

        // Create proxy in database
        const proxy = await db.proxy.create({
          data: {
            userId: user!.id,
            providerId: provider.id,
            subscriptionId: subscription.id,
            externalProxyId: username,
            type: product.proxyType,
            host: provider.apiEndpoint.replace("api.", "gate."),
            port: 7000,
            username,
            password,
            protocol: "HTTP",
            status: "ACTIVE",
            bandwidthLimit: product.bandwidth
              ? BigInt(Math.ceil((product.bandwidth * 1024 * 1024 * 1024) / proxiesToCreate))
              : null,
          },
        });

        createdProxies.push(proxy);
      } catch (proxyErr) {
        console.error(`Error creating proxy ${i + 1}:`, proxyErr);
        // Continue with other proxies even if one fails
      }
    }

    // Return subscription with proxies info
    return NextResponse.json({
      ...subscription,
      proxiesCreated: createdProxies.length,
      pricing: {
        unitPrice: pricing.unitPrice,
        totalPrice: pricing.totalPrice,
        monthlyEquivalent: pricing.monthlyEquivalent,
        volumeDiscount: pricing.volumeDiscountPercent,
        periodDiscount: pricing.periodDiscountPercent,
        totalDiscount: pricing.totalDiscountPercent,
        savings: pricing.savings,
      },
    }, { status: 201 });
  } catch (err) {
    console.error("Error creating subscription:", err);
    return errorResponse("Failed to create subscription", 500);
  }
}
