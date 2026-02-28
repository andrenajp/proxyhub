/**
 * Billing Portal API - Creates Stripe Customer Portal session
 *
 * POST /api/portal - Create portal session
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";
import { createPortalSession } from "@/lib/stripe";

export async function POST() {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const dbUser = await db.user.findUnique({
      where: { id: user!.id },
    });

    if (!dbUser?.stripeCustomerId) {
      return errorResponse("No billing account found", 404);
    }

    const portalSession = await createPortalSession({
      customerId: dbUser.stripeCustomerId,
      returnUrl: `${process.env.NEXTAUTH_URL}/subscriptions`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (err) {
    console.error("Portal session error:", err);
    return errorResponse("Failed to create portal session", 500);
  }
}
