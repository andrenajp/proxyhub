/**
 * Admin Providers API
 *
 * GET /api/admin/providers - List all providers
 * POST /api/admin/providers - Create a new provider
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const providers = await db.provider.findMany({
      include: {
        _count: {
          select: { products: true, proxies: true },
        },
      },
      orderBy: { priority: "desc" },
    });

    return NextResponse.json(providers);
  } catch (err) {
    console.error("Error fetching providers:", err);
    return errorResponse("Failed to fetch providers", 500);
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const data = await request.json();

    if (!data.name || !data.type || !data.apiEndpoint) {
      return errorResponse("name, type, and apiEndpoint are required", 400);
    }

    const provider = await db.provider.create({
      data: {
        name: data.name,
        type: data.type,
        apiEndpoint: data.apiEndpoint,
        apiCredentials: data.apiCredentials || {},
        costPerUnit: data.costPerUnit || 0,
        currency: data.currency || "USD",
        active: data.active ?? true,
        priority: data.priority || 0,
        healthStatus: "UNKNOWN",
      },
    });

    return NextResponse.json(provider, { status: 201 });
  } catch (err) {
    console.error("Error creating provider:", err);
    return errorResponse("Failed to create provider", 500);
  }
}
