/**
 * Pricing Calculator API
 *
 * POST /api/pricing/calculate - Calculate price with discounts
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculatePricing, getVolumeTiers, getPeriodOptions } from "@/lib/pricing";
import { BillingCycle } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const { productId, quantity = 1, billingCycle = "MONTHLY" } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    // Validate inputs
    if (quantity < 1 || quantity > 1000) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    const validCycles: BillingCycle[] = ["MONTHLY", "QUARTERLY", "SEMIANNUAL", "YEARLY"];
    if (!validCycles.includes(billingCycle)) {
      return NextResponse.json({ error: "Invalid billing cycle" }, { status: 400 });
    }

    // Get product
    const product = await db.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        slug: true,
        priceMonthly: true,
        volumeDiscounts: true,
        periodDiscounts: true,
        bandwidth: true,
        ipCount: true,
        protocols: true,
        geoCountry: true,
        geoState: true,
        geoCity: true,
        concurrentLimit: true,
        sessionType: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const volumeDiscounts = product.volumeDiscounts as Record<string, number> | null;
    const periodDiscounts = product.periodDiscounts as Record<string, number> | null;

    // Calculate pricing
    const pricing = calculatePricing({
      basePrice: Number(product.priceMonthly),
      quantity,
      billingCycle,
      volumeDiscounts,
      periodDiscounts,
    });

    // Get available discount tiers for UI
    const volumeTiers = getVolumeTiers(volumeDiscounts);
    const periodOptions = getPeriodOptions(periodDiscounts);

    return NextResponse.json({
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        basePrice: Number(product.priceMonthly),
        bandwidth: product.bandwidth,
        ipCount: product.ipCount,
        sessionType: product.sessionType,
        features: {
          protocols: product.protocols,
          geoCountry: product.geoCountry,
          geoState: product.geoState,
          geoCity: product.geoCity,
          concurrentLimit: product.concurrentLimit,
        },
      },
      quantity,
      billingCycle,
      pricing: {
        basePrice: Number(product.priceMonthly),
        unitPrice: pricing.unitPrice,
        totalPrice: pricing.totalPrice,
        monthlyEquivalent: pricing.monthlyEquivalent,
        volumeDiscount: pricing.volumeDiscountPercent,
        periodDiscount: pricing.periodDiscountPercent,
        totalDiscount: pricing.totalDiscountPercent,
        savings: pricing.savings,
        billingPeriodMonths: pricing.billingPeriodMonths,
      },
      discountOptions: {
        volumeTiers,
        periodOptions,
      },
    });
  } catch (err) {
    console.error("Error calculating pricing:", err);
    return NextResponse.json({ error: "Failed to calculate pricing" }, { status: 500 });
  }
}
