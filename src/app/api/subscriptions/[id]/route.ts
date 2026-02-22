/**
 * Single Subscription API
 *
 * GET /api/subscriptions/[id] - Get subscription details
 * PATCH /api/subscriptions/[id] - Update subscription (cancel, etc.)
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const subscription = await db.subscription.findFirst({
      where: {
        id,
        userId: user!.id,
      },
      include: {
        product: {
          include: {
            providers: {
              include: { provider: true },
            },
          },
        },
        proxies: true,
      },
    });

    if (!subscription) {
      return errorResponse("Subscription not found", 404);
    }

    return NextResponse.json(subscription);
  } catch (err) {
    console.error("Error fetching subscription:", err);
    return errorResponse("Failed to fetch subscription", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const { action } = await request.json();

    const subscription = await db.subscription.findFirst({
      where: {
        id,
        userId: user!.id,
      },
    });

    if (!subscription) {
      return errorResponse("Subscription not found", 404);
    }

    // Handle cancel action
    if (action === "cancel") {
      const updated = await db.subscription.update({
        where: { id },
        data: {
          status: "CANCELED",
          cancelAtPeriodEnd: true,
          canceledAt: new Date(),
        },
      });

      return NextResponse.json(updated);
    }

    // Handle pause action
    if (action === "pause") {
      const updated = await db.subscription.update({
        where: { id },
        data: { status: "PAUSED" },
      });

      return NextResponse.json(updated);
    }

    // Handle resume action
    if (action === "resume") {
      if (subscription.status !== "PAUSED") {
        return errorResponse("Can only resume paused subscriptions", 400);
      }

      const updated = await db.subscription.update({
        where: { id },
        data: { status: "ACTIVE" },
      });

      return NextResponse.json(updated);
    }

    return errorResponse("Invalid action", 400);
  } catch (err) {
    console.error("Error updating subscription:", err);
    return errorResponse("Failed to update subscription", 500);
  }
}
