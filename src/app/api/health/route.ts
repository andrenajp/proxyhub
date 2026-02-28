import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const health = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
    checks: {} as Record<string, { status: string; latency?: number; error?: string }>,
  };

  // Database check
  const dbStart = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    health.checks.database = {
      status: "healthy",
      latency: Date.now() - dbStart,
    };
  } catch (error) {
    health.checks.database = {
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
    health.status = "degraded";
  }

  // Smartproxy check (basic)
  if (process.env.SMARTPROXY_API_KEY) {
    health.checks.smartproxy = {
      status: "configured",
    };
  } else {
    health.checks.smartproxy = {
      status: "not_configured",
    };
  }

  // Stripe check (basic)
  if (process.env.STRIPE_SECRET_KEY) {
    health.checks.stripe = {
      status: "configured",
    };
  } else {
    health.checks.stripe = {
      status: "not_configured",
    };
  }

  // Environment
  health.checks.environment = {
    status: process.env.NODE_ENV || "development",
  };

  const statusCode = health.status === "healthy" ? 200 : 503;
  return NextResponse.json(health, { status: statusCode });
}
