/**
 * Admin Products API
 *
 * GET /api/admin/products - List all products (including inactive)
 * POST /api/admin/products - Create a new product
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const products = await db.product.findMany({
      include: {
        providers: {
          include: {
            provider: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
        _count: {
          select: { subscriptions: true },
        },
      },
      orderBy: [{ category: "asc" }, { priceMonthly: "asc" }],
    });

    return NextResponse.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    return errorResponse("Failed to fetch products", 500);
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const data = await request.json();

    if (!data.name || !data.slug || data.priceMonthly === undefined) {
      return errorResponse("name, slug, and priceMonthly are required", 400);
    }

    const product = await db.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        category: data.category || "BASIC",
        proxyType: data.proxyType || "RESIDENTIAL",
        priceMonthly: data.priceMonthly,
        priceYearly: data.priceYearly,
        marginPercentage: data.marginPercentage || 30,
        bandwidth: data.bandwidth,
        ipCount: data.ipCount || 1,
        locations: data.locations || [],
        active: data.active ?? true,
      },
    });

    // Link to providers if specified
    if (data.providerIds && Array.isArray(data.providerIds)) {
      for (let i = 0; i < data.providerIds.length; i++) {
        await db.productProvider.create({
          data: {
            productId: product.id,
            providerId: data.providerIds[i],
            priority: i,
          },
        });
      }
    }

    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    console.error("Error creating product:", err);
    return errorResponse("Failed to create product", 500);
  }
}
