/**
 * Pricing Calculator
 *
 * Handles volume and period discounts for subscriptions
 */

import { BillingCycle } from "@prisma/client";

type VolumeDiscounts = Record<string, number>; // { "10": 5, "25": 10 } = 10 units = 5% off
type PeriodDiscounts = Record<string, number>; // { "QUARTERLY": 5, "SEMIANNUAL": 12, "YEARLY": 25 }

export interface PricingInput {
  basePrice: number;       // Monthly price per unit
  quantity: number;        // Number of units
  billingCycle: BillingCycle;
  volumeDiscounts?: VolumeDiscounts | null;
  periodDiscounts?: PeriodDiscounts | null;
}

export interface PricingResult {
  unitPrice: number;           // Price per unit after discounts
  totalPrice: number;          // Total price for all units and period
  monthlyEquivalent: number;   // Monthly equivalent for comparison
  volumeDiscountPercent: number;
  periodDiscountPercent: number;
  totalDiscountPercent: number;
  savings: number;             // Amount saved compared to base price
  billingPeriodMonths: number;
}

// Billing cycle to months mapping
const BILLING_CYCLE_MONTHS: Record<BillingCycle, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  SEMIANNUAL: 6,
  YEARLY: 12,
};

/**
 * Calculate volume discount based on quantity tiers
 * Uses the highest applicable tier
 */
export function calculateVolumeDiscount(
  quantity: number,
  volumeDiscounts?: VolumeDiscounts | null
): number {
  if (!volumeDiscounts) return 0;

  let discount = 0;
  const tiers = Object.entries(volumeDiscounts)
    .map(([threshold, pct]) => ({ threshold: parseInt(threshold), discount: pct }))
    .sort((a, b) => b.threshold - a.threshold); // Sort descending

  for (const tier of tiers) {
    if (quantity >= tier.threshold) {
      discount = tier.discount;
      break;
    }
  }

  return discount;
}

/**
 * Calculate period discount based on billing cycle
 */
export function calculatePeriodDiscount(
  billingCycle: BillingCycle,
  periodDiscounts?: PeriodDiscounts | null
): number {
  if (!periodDiscounts) return 0;
  return periodDiscounts[billingCycle] || 0;
}

/**
 * Calculate full pricing breakdown
 */
export function calculatePricing(input: PricingInput): PricingResult {
  const { basePrice, quantity, billingCycle, volumeDiscounts, periodDiscounts } = input;

  // Get discounts
  const volumeDiscountPercent = calculateVolumeDiscount(quantity, volumeDiscounts);
  const periodDiscountPercent = calculatePeriodDiscount(billingCycle, periodDiscounts);

  // Discounts are cumulative (both apply)
  const totalDiscountPercent = volumeDiscountPercent + periodDiscountPercent;

  // Calculate unit price after volume discount
  const discountMultiplier = 1 - totalDiscountPercent / 100;
  const unitPrice = Number((basePrice * discountMultiplier).toFixed(2));

  // Get billing period in months
  const billingPeriodMonths = BILLING_CYCLE_MONTHS[billingCycle];

  // Total price = unit price × quantity × months
  const totalPrice = Number((unitPrice * quantity * billingPeriodMonths).toFixed(2));

  // Monthly equivalent (for comparison)
  const monthlyEquivalent = Number((totalPrice / billingPeriodMonths).toFixed(2));

  // Calculate savings compared to base (no discounts, monthly)
  const baseTotal = basePrice * quantity * billingPeriodMonths;
  const savings = Number((baseTotal - totalPrice).toFixed(2));

  return {
    unitPrice,
    totalPrice,
    monthlyEquivalent,
    volumeDiscountPercent,
    periodDiscountPercent,
    totalDiscountPercent,
    savings,
    billingPeriodMonths,
  };
}

/**
 * Format price for display
 */
export function formatPrice(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get all available volume discount tiers (for UI display)
 */
export function getVolumeTiers(volumeDiscounts?: VolumeDiscounts | null): Array<{
  threshold: number;
  discount: number;
}> {
  if (!volumeDiscounts) return [];

  return Object.entries(volumeDiscounts)
    .map(([threshold, discount]) => ({
      threshold: parseInt(threshold),
      discount,
    }))
    .sort((a, b) => a.threshold - b.threshold);
}

/**
 * Get all available period discount options (for UI display)
 */
export function getPeriodOptions(periodDiscounts?: PeriodDiscounts | null): Array<{
  cycle: BillingCycle;
  months: number;
  discount: number;
  label: string;
}> {
  const options: Array<{
    cycle: BillingCycle;
    months: number;
    discount: number;
    label: string;
  }> = [
    { cycle: "MONTHLY", months: 1, discount: 0, label: "Monthly" },
    { cycle: "QUARTERLY", months: 3, discount: periodDiscounts?.QUARTERLY || 0, label: "Quarterly" },
    { cycle: "SEMIANNUAL", months: 6, discount: periodDiscounts?.SEMIANNUAL || 0, label: "Semi-Annual" },
    { cycle: "YEARLY", months: 12, discount: periodDiscounts?.YEARLY || 0, label: "Yearly" },
  ];

  return options;
}
