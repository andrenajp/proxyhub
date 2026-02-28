/**
 * Admin Subscriptions API
 * GET /api/admin/subscriptions - List all subscriptions
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const subscriptions = await db.subscription.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        product: {
          select: {
            name: true,
            proxyType: true,
          },
        },
      },
    });

    return NextResponse.json(subscriptions);
  } catch (err) {
    console.error("Error fetching subscriptions:", err);
    return errorResponse("Failed to fetch subscriptions", 500);
  }
}
