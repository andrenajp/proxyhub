/**
 * Products API (Public)
 *
 * GET /api/products - List all active products
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");

    const products = await db.product.findMany({
      where: {
        active: true,
        ...(type && { proxyType: type as any }),
        ...(category && { category: category as any }),
      },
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
      },
      orderBy: [{ proxyType: "asc" }, { displayOrder: "asc" }],
    });

    return NextResponse.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
