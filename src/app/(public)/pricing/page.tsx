"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  proxyType: string;
  sessionType: string;
  priceMonthly: number;
  bandwidth: number | null;
  ipCount: number;
  protocols: string[];
  geoCountry: boolean;
  geoState: boolean;
  geoCity: boolean;
  concurrentLimit: number | null;
  volumeDiscounts: Record<string, number> | null;
  periodDiscounts: Record<string, number> | null;
  highlighted: boolean;
  locations: string[];
}

interface PricingResult {
  unitPrice: number;
  totalPrice: number;
  monthlyEquivalent: number;
  volumeDiscount: number;
  periodDiscount: number;
  totalDiscount: number;
  savings: number;
  billingPeriodMonths: number;
}

type BillingCycle = "MONTHLY" | "QUARTERLY" | "SEMIANNUAL" | "YEARLY";
type ProxyCategory = "residential-rotating" | "residential-sticky" | "datacenter";

const BILLING_OPTIONS: { value: BillingCycle; label: string; months: number }[] = [
  { value: "MONTHLY", label: "Monthly", months: 1 },
  { value: "QUARTERLY", label: "Quarterly", months: 3 },
  { value: "SEMIANNUAL", label: "Semi-Annual", months: 6 },
  { value: "YEARLY", label: "Yearly", months: 12 },
];

const CATEGORY_TABS: { value: ProxyCategory; label: string; shortLabel: string }[] = [
  { value: "datacenter", label: "Datacenter Proxies", shortLabel: "Datacenter" },
  { value: "residential-rotating", label: "Residential Proxies", shortLabel: "Residential" },
  { value: "residential-sticky", label: "Static Residential", shortLabel: "Static" },
];

const LOCATIONS = [
  { iso: "US", country: "United States", cities: 59 },
  { iso: "GB", country: "United Kingdom", cities: 12 },
  { iso: "DE", country: "Germany", cities: 8 },
  { iso: "FR", country: "France", cities: 6 },
  { iso: "CA", country: "Canada", cities: 5 },
  { iso: "AU", country: "Australia", cities: 4 },
  { iso: "JP", country: "Japan", cities: 3 },
  { iso: "NL", country: "Netherlands", cities: 2 },
];

function PricingContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") as ProxyCategory | null;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ProxyCategory>(
    categoryParam && ["datacenter", "residential-rotating", "residential-sticky"].includes(categoryParam)
      ? categoryParam
      : "datacenter"
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [quantity, setQuantity] = useState(1);
  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [calculatingPrice, setCalculatingPrice] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getFilteredProducts = useCallback(() => {
    return products.filter((p) => {
      if (activeCategory === "datacenter") return p.proxyType === "DATACENTER";
      if (activeCategory === "residential-rotating") return p.proxyType === "RESIDENTIAL" && p.sessionType === "ROTATING";
      return p.proxyType === "RESIDENTIAL" && p.sessionType === "STICKY";
    });
  }, [products, activeCategory]);

  useEffect(() => {
    const filtered = getFilteredProducts();
    if (filtered.length > 0) {
      setSelectedProduct(filtered[0]);
      setQuantity(1);
    } else {
      setSelectedProduct(null);
    }
  }, [activeCategory, products, getFilteredProducts]);

  useEffect(() => {
    if (!selectedProduct) {
      setPricing(null);
      return;
    }

    setCalculatingPrice(true);

    // Debounce the price calculation to avoid excessive API calls
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetch("/api/pricing/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: selectedProduct.id, quantity, billingCycle }),
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data) => {
          setPricing(data.pricing);
          setCalculatingPrice(false);
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            setCalculatingPrice(false);
          }
        });
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [selectedProduct, quantity, billingCycle]);

  const formatPrice = (amount: number) => `$${amount.toFixed(2)}`;
  const getMaxQuantity = () => (selectedProduct?.proxyType === "DATACENTER" ? 500 : 100);

  const getCurrentDiscount = () => {
    if (!selectedProduct?.volumeDiscounts) return 0;
    const discounts = selectedProduct.volumeDiscounts;
    const tiers = Object.entries(discounts)
      .map(([t, d]) => ({ threshold: parseInt(t), discount: d }))
      .sort((a, b) => b.threshold - a.threshold);
    for (const tier of tiers) {
      if (quantity >= tier.threshold) return tier.discount;
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-snow)] flex items-center justify-center pt-20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-[3px] border-[var(--color-mist)] border-t-[var(--color-accent)] rounded-full animate-spin" />
          <span className="text-[var(--color-slate)] font-medium">Loading pricing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-snow)] pt-20">
      {/* Hero Header */}
      <section className="relative bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-block text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider mb-4">
              Pricing
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-pure)] leading-[0.95] mb-6">
              Simple,
              <br />
              <span className="text-[var(--color-slate)]">Transparent</span>
              <br />
              Pricing
            </h1>
            <p className="text-xl text-[var(--color-fog)] max-w-xl">
              Configure exactly what you need. Volume and period discounts automatically applied.
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="relative z-10 border-t border-[var(--color-graphite)]">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="flex overflow-x-auto">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveCategory(tab.value)}
                  className={`relative px-8 py-5 font-display font-semibold text-sm uppercase tracking-wider transition-colors whitespace-nowrap ${
                    activeCategory === tab.value
                      ? "text-[var(--color-accent)]"
                      : "text-[var(--color-fog)] hover:text-[var(--color-pure)]"
                  }`}
                >
                  <span className="hidden md:inline">{tab.label}</span>
                  <span className="md:hidden">{tab.shortLabel}</span>
                  {activeCategory === tab.value && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--color-accent)]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Left: Configuration */}
          <div className="lg:col-span-3 space-y-8">
            {/* Product Selection */}
            <div className="bg-[var(--color-pure)] border-brutal p-8">
              <h3 className="font-display font-bold text-lg text-[var(--color-void)] mb-6">
                1. Select Product
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {getFilteredProducts().map((product) => (
                  <button
                    key={product.id}
                    onClick={() => {
                      setSelectedProduct(product);
                      setQuantity(1);
                    }}
                    className={`relative p-6 text-left transition-all ${
                      selectedProduct?.id === product.id
                        ? "bg-[var(--color-void)] text-[var(--color-pure)] border-brutal border-[var(--color-accent)]"
                        : "bg-[var(--color-snow)] border-brutal hover:border-[var(--color-slate)]"
                    }`}
                  >
                    {product.highlighted && (
                      <span className="absolute -top-3 right-4 px-3 py-1 bg-[var(--color-accent)] text-[var(--color-void)] text-xs font-display font-bold uppercase tracking-wider">
                        Popular
                      </span>
                    )}
                    <div className="font-display font-bold text-lg mb-2">
                      {product.name.split(" ").pop()}
                    </div>
                    <div className={`text-sm ${
                      selectedProduct?.id === product.id ? "text-[var(--color-fog)]" : "text-[var(--color-slate)]"
                    }`}>
                      {product.bandwidth ? `${product.bandwidth}GB included` : "Unlimited bandwidth"}
                    </div>
                    <div className={`font-display font-bold text-2xl mt-4 ${
                      selectedProduct?.id === product.id ? "text-[var(--color-accent)]" : "text-[var(--color-void)]"
                    }`}>
                      {formatPrice(Number(product.priceMonthly))}
                      <span className={`text-sm font-normal ${
                        selectedProduct?.id === product.id ? "text-[var(--color-fog)]" : "text-[var(--color-slate)]"
                      }`}>
                        /mo
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Billing Period */}
            <div className="bg-[var(--color-pure)] border-brutal p-8">
              <h3 className="font-display font-bold text-lg text-[var(--color-void)] mb-6">
                2. Billing Period
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {BILLING_OPTIONS.map((option) => {
                  const discount = selectedProduct?.periodDiscounts?.[option.value] || 0;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setBillingCycle(option.value)}
                      className={`relative p-4 text-center transition-all ${
                        billingCycle === option.value
                          ? "bg-[var(--color-void)] text-[var(--color-pure)] border-brutal border-[var(--color-accent)]"
                          : "bg-[var(--color-snow)] border-brutal hover:border-[var(--color-slate)]"
                      }`}
                    >
                      {discount > 0 && (
                        <span className="absolute -top-2 -right-2 w-8 h-8 bg-[var(--color-accent)] text-[var(--color-void)] text-xs font-bold flex items-center justify-center">
                          -{discount}%
                        </span>
                      )}
                      <div className="font-display font-bold">{option.label}</div>
                      <div className={`text-sm ${
                        billingCycle === option.value ? "text-[var(--color-fog)]" : "text-[var(--color-slate)]"
                      }`}>
                        {option.months} month{option.months > 1 ? "s" : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className="bg-[var(--color-pure)] border-brutal p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-lg text-[var(--color-void)]">
                  3. Quantity
                </h3>
                {getCurrentDiscount() > 0 && (
                  <span className="px-3 py-1 bg-[var(--color-accent)] text-[var(--color-void)] text-sm font-display font-bold">
                    +{getCurrentDiscount()}% Volume Discount
                  </span>
                )}
              </div>

              {/* Quantity Input */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-14 h-14 border-brutal flex items-center justify-center text-2xl hover:bg-[var(--color-mist)] transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(getMaxQuantity(), Math.max(1, parseInt(e.target.value) || 1)))}
                  className="flex-1 h-14 border-brutal text-center font-display text-2xl font-bold focus:outline-none focus:border-[var(--color-accent)]"
                  aria-label="Quantity"
                />
                <button
                  onClick={() => setQuantity(Math.min(getMaxQuantity(), quantity + 1))}
                  className="w-14 h-14 border-brutal flex items-center justify-center text-2xl hover:bg-[var(--color-mist)] transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Quantity Slider */}
              <div className="relative">
                <input
                  type="range"
                  min="1"
                  max={getMaxQuantity()}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="w-full h-2 bg-[var(--color-mist)] appearance-none cursor-pointer"
                  aria-label="Quantity slider"
                  style={{
                    background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${(quantity / getMaxQuantity()) * 100}%, var(--color-mist) ${(quantity / getMaxQuantity()) * 100}%, var(--color-mist) 100%)`,
                  }}
                />
                <div className="flex justify-between text-sm text-[var(--color-slate)] mt-2">
                  <span>1</span>
                  <span>{getMaxQuantity()}</span>
                </div>
              </div>

              {/* Volume Discount Tiers */}
              {selectedProduct?.volumeDiscounts && (
                <div className="mt-6 pt-6 border-t border-[var(--color-mist)]">
                  <div className="text-sm text-[var(--color-slate)] mb-3">Volume discount tiers:</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selectedProduct.volumeDiscounts)
                      .sort(([a], [b]) => parseInt(a) - parseInt(b))
                      .map(([threshold, discount]) => (
                        <span
                          key={threshold}
                          className={`px-3 py-1 text-sm ${
                            quantity >= parseInt(threshold)
                              ? "bg-[var(--color-accent)] text-[var(--color-void)] font-bold"
                              : "bg-[var(--color-mist)] text-[var(--color-slate)]"
                          }`}
                        >
                          {threshold}+ = {discount}% off
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-[var(--color-void)] border-brutal border-[var(--color-accent)] p-8">
              <h3 className="font-display font-bold text-lg text-[var(--color-pure)] mb-8">
                Order Summary
              </h3>

              {pricing && !calculatingPrice ? (
                <>
                  {/* Summary Lines */}
                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between text-[var(--color-fog)]">
                      <span>Product</span>
                      <span className="text-[var(--color-pure)] font-medium">
                        {selectedProduct?.name.split(" ").pop()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--color-fog)]">
                      <span>Quantity</span>
                      <span className="text-[var(--color-pure)] font-medium">{quantity}</span>
                    </div>
                    <div className="flex justify-between text-[var(--color-fog)]">
                      <span>Base Price</span>
                      <span className="text-[var(--color-pure)] font-medium">
                        {formatPrice(Number(selectedProduct?.priceMonthly || 0))}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--color-fog)]">
                      <span>Billing Period</span>
                      <span className="text-[var(--color-pure)] font-medium">
                        {pricing.billingPeriodMonths} month{pricing.billingPeriodMonths > 1 ? "s" : ""}
                      </span>
                    </div>
                    {pricing.totalDiscount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[var(--color-accent)]">Total Discount</span>
                        <span className="text-[var(--color-accent)] font-bold">-{pricing.totalDiscount}%</span>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-[var(--color-graphite)] my-6" />

                  {/* Savings */}
                  {pricing.savings > 0 && (
                    <div className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)] p-4 mb-6">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--color-accent)] font-medium">You save</span>
                        <span className="text-[var(--color-accent)] font-display font-bold text-xl">
                          {formatPrice(pricing.savings)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Total */}
                  <div className="mb-8">
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="text-[var(--color-fog)]">Monthly Equivalent</span>
                      <span className="text-[var(--color-pure)] font-display font-bold text-xl">
                        {formatPrice(pricing.monthlyEquivalent)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[var(--color-pure)] font-display font-bold">Total</span>
                      <span className="text-[var(--color-accent)] font-display font-bold text-4xl">
                        {formatPrice(pricing.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* CTA */}
                  <Link
                    href={`/register?redirect=/subscriptions&product=${selectedProduct?.slug || ""}&quantity=${quantity}&billing=${billingCycle}`}
                    className="group block w-full bg-[var(--color-accent)] text-[var(--color-void)] text-center py-5 font-display font-bold text-lg transition-all hover:translate-x-[-4px] hover:translate-y-[-4px]"
                    style={{ boxShadow: "4px 4px 0 var(--color-accent-dim)" }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      Order Now
                      <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </Link>

                  <p className="text-center text-sm text-[var(--color-fog)] mt-4">
                    Already have an account?{" "}
                    <Link href="/login?redirect=/subscriptions" className="text-[var(--color-accent)] hover:underline">
                      Sign in
                    </Link>
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-10 h-10 border-[3px] border-[var(--color-graphite)] border-t-[var(--color-accent)] rounded-full animate-spin" />
                  <span className="text-[var(--color-fog)] mt-4">Calculating...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Locations Table */}
      <section className="bg-[var(--color-pure)] border-t border-[var(--color-mist)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
            <div>
              <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
                Coverage
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-void)] mt-3">
                Available Locations
              </h2>
            </div>
            <Link
              href="/locations"
              className="inline-flex items-center gap-2 font-display font-semibold text-[var(--color-void)] hover:text-[var(--color-accent)] transition-colors"
            >
              View All Locations
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          {/* Locations Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LOCATIONS.map((loc) => (
              <div
                key={loc.iso}
                className="bg-[var(--color-snow)] border-brutal p-6 hover:border-[var(--color-accent)] transition-colors group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-bold text-2xl text-[var(--color-void)]">
                    {loc.iso}
                  </span>
                  <span className="px-2 py-1 bg-[var(--color-mist)] text-[var(--color-slate)] text-sm">
                    {loc.cities} cities
                  </span>
                </div>
                <div className="text-[var(--color-slate)] group-hover:text-[var(--color-void)] transition-colors">
                  {loc.country}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12 pt-12 border-t border-[var(--color-mist)]">
            <p className="text-[var(--color-slate)] text-lg">
              Available in <span className="font-display font-bold text-[var(--color-void)]">195+ countries</span> with{" "}
              <span className="font-display font-bold text-[var(--color-void)]">{LOCATIONS.reduce((sum, l) => sum + l.cities, 0)}+ cities</span>
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-[var(--color-void)] grain">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="text-center mb-12">
            <span className="text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider">
              All Plans Include
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-pure)] mt-4">
              Everything You Need
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "All Protocols", desc: "HTTP, HTTPS, and SOCKS5 support" },
              { title: "Dashboard Access", desc: "Manage everything online" },
              { title: "24/7 Support", desc: "Round-the-clock technical help" },
              { title: "Geo Targeting", desc: "Country, state, city level" },
              { title: "99.9% Uptime SLA", desc: "Enterprise reliability" },
              { title: "Instant Activation", desc: "Proxies ready in seconds" },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="flex items-start gap-4 p-6 border border-[var(--color-graphite)] hover:border-[var(--color-accent)] transition-colors"
              >
                <div className="w-10 h-10 bg-[var(--color-accent)] flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display font-bold text-[var(--color-pure)] mb-1">{feature.title}</h3>
                  <p className="text-sm text-[var(--color-fog)]">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--color-snow)] flex items-center justify-center pt-20">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-[3px] border-[var(--color-mist)] border-t-[var(--color-accent)] rounded-full animate-spin" />
            <span className="text-[var(--color-slate)] font-medium">Loading pricing...</span>
          </div>
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}
