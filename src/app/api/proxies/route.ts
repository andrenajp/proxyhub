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
import { encrypt, decrypt, isEncryptionEnabled } from "@/lib/encryption";

// Helper to serialize BigInt values to strings
function serializeBigInt<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj, (_, value) =>
    typeof value === "bigint" ? value.toString() : value
  ));
}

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

    // Decrypt passwords for display
    const decryptedProxies = proxies.map((proxy) => ({
      ...proxy,
      password: proxy.password ? decrypt(proxy.password) : null,
    }));

    return NextResponse.json(serializeBigInt(decryptedProxies));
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

    // Generate credentials (alphanumeric only - Smartproxy requirement, min 6 chars)
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const randomStr = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const username = `u${randomStr(6)}${Date.now().toString(36)}`;
    const password = `p${randomStr(11)}`; // 12 chars total (p + 11)

    // Map product type to Smartproxy product type
    const productTypeMap: Record<string, "DYNAMIC_RESIDENTIAL_TRAFFIC" | "STATIC_DATACENTER_IP" | "STATIC_RESIDENTIAL_IP"> = {
      RESIDENTIAL: "DYNAMIC_RESIDENTIAL_TRAFFIC",
      DATACENTER: "STATIC_DATACENTER_IP",
      ISP: "STATIC_RESIDENTIAL_IP",
      MOBILE: "DYNAMIC_RESIDENTIAL_TRAFFIC", // fallback
    };

    // Provision on provider (Smartproxy)
    if (provider.name === "Smartproxy") {
      const smartproxyAdapter = getProvider("smartproxy");

      // Create with proper limits and audit trail
      await smartproxyAdapter.createSubUser({
        username,
        password,
        trafficLimitGB: subscription.product.bandwidth || undefined,
        productType: productTypeMap[subscription.product.proxyType] || "DYNAMIC_RESIDENTIAL_TRAFFIC",
        remark: `user:${user!.id.slice(0, 8)}|sub:${subscriptionId.slice(0, 8)}|prod:${subscription.product.slug}`,
      });
    }

    // Encrypt password before storing
    const encryptedPassword = isEncryptionEnabled() ? encrypt(password) : password;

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
        password: encryptedPassword,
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

    // Return decrypted password for immediate use
    const proxyResponse = {
      ...proxy,
      password,
    };

    return NextResponse.json(serializeBigInt(proxyResponse), { status: 201 });
  } catch (err) {
    console.error("Error creating proxy:", err);
    return errorResponse("Failed to create proxy", 500);
  }
}
