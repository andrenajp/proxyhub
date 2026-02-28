import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const start = Date.now();

  try {
    // Basic connectivity
    await db.$queryRaw`SELECT 1`;

    // Get counts
    const [userCount, productCount, subscriptionCount, proxyCount] = await Promise.all([
      db.user.count(),
      db.product.count(),
      db.subscription.count(),
      db.proxy.count(),
    ]);

    return NextResponse.json({
      status: "healthy",
      latency: Date.now() - start,
      timestamp: new Date().toISOString(),
      stats: {
        users: userCount,
        products: productCount,
        subscriptions: subscriptionCount,
        proxies: proxyCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        latency: Date.now() - start,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
