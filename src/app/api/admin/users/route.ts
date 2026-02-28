/**
 * Admin Users API
 * GET /api/admin/users - List all users
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const users = await db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            subscriptions: true,
            proxies: true,
          },
        },
      },
    });

    return NextResponse.json(users);
  } catch (err) {
    console.error("Admin users error:", err);
    return errorResponse("Failed to fetch users", 500);
  }
}
