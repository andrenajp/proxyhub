/**
 * Admin Stats API
 * GET /api/admin/stats - Get dashboard statistics
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    // Get total users
    const totalUsers = await db.user.count();

    // Get active subscriptions
    const activeSubscriptions = await db.subscription.count({
      where: { status: "ACTIVE" },
    });

    // Get total revenue from successful transactions
    const revenueResult = await db.transaction.aggregate({
      where: { status: "SUCCEEDED" },
      _sum: { amount: true },
    });
    const totalRevenue = Number(revenueResult._sum.amount || 0);

    // Get new messages count
    const newMessages = await db.contactMessage.count({
      where: { status: "NEW" },
    });

    // Get recent users
    const recentUsers = await db.user.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Get recent subscriptions
    const recentSubscriptions = await db.subscription.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
        product: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json({
      totalUsers,
      activeSubscriptions,
      totalRevenue,
      newMessages,
      recentUsers,
      recentSubscriptions,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return errorResponse("Failed to fetch stats", 500);
  }
}
