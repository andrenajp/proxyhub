"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  proxyType: string;
  sessionType: string;
  priceMonthly: number;
  bandwidth: number | null;
  ipCount: number;
  protocols: string[];
  volumeDiscounts: Record<string, number> | null;
  periodDiscounts: Record<string, number> | null;
  highlighted: boolean;
}

interface Proxy {
  id: string;
  host: string;
  port: number;
  username: string;
  password: string;
  status: string;
}

interface Subscription {
  id: string;
  status: string;
  billingCycle: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  product: Product;
  proxies: Proxy[];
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

const BILLING_OPTIONS: { value: BillingCycle; label: string }[] = [
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly (-5%)" },
  { value: "SEMIANNUAL", label: "Semi-Annual (-12%)" },
  { value: "YEARLY", label: "Yearly (-25%)" },
];

function SubscriptionsContent() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewOrder, setShowNewOrder] = useState(false);

  // Order form state
  const [activeCategory, setActiveCategory] = useState<ProxyCategory>("datacenter");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [quantity, setQuantity] = useState(1);
  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [calculatingPrice, setCalculatingPrice] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  // Expanded subscription for proxy details
  const [expandedSub, setExpandedSub] = useState<string | null>(null);

  // URL params for Stripe redirect
  const searchParams = useSearchParams();
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchData();

    // Handle Stripe redirect
    if (searchParams.get("success")) {
      setNotification({ type: "success", message: "Payment successful! Your subscription is being activated." });
      // Clear URL params
      window.history.replaceState({}, "", "/subscriptions");
    } else if (searchParams.get("canceled")) {
      setNotification({ type: "error", message: "Payment was canceled. No charges were made." });
      window.history.replaceState({}, "", "/subscriptions");
    }
  }, [searchParams]);

  async function fetchData() {
    try {
      const [subsRes, productsRes] = await Promise.all([
        fetch("/api/subscriptions"),
        fetch("/api/products"),
      ]);

      if (subsRes.ok) setSubscriptions(await subsRes.json());
      if (productsRes.ok) setProducts(await productsRes.json());
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }

  // Filter products by category
  const getFilteredProducts = useCallback(() => {
    return products.filter((p) => {
      if (activeCategory === "datacenter") return p.proxyType === "DATACENTER";
      if (activeCategory === "residential-rotating") return p.proxyType === "RESIDENTIAL" && p.sessionType === "ROTATING";
      return p.proxyType === "RESIDENTIAL" && p.sessionType === "STICKY";
    });
  }, [products, activeCategory]);

  // Auto-select first product when category changes
  useEffect(() => {
    const filtered = getFilteredProducts();
    if (filtered.length > 0 && showNewOrder) {
      setSelectedProduct(filtered[0]);
      setQuantity(1);
    }
  }, [activeCategory, products, showNewOrder, getFilteredProducts]);

  // Calculate pricing
  useEffect(() => {
    if (!selectedProduct) {
      setPricing(null);
      return;
    }

    setCalculatingPrice(true);
    fetch("/api/pricing/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: selectedProduct.id, quantity, billingCycle }),
    })
      .then((res) => res.json())
      .then((data) => {
        setPricing(data.pricing);
        setCalculatingPrice(false);
      })
      .catch(() => setCalculatingPrice(false));
  }, [selectedProduct, quantity, billingCycle]);

  async function createSubscription() {
    if (!selectedProduct) return;

    setSubscribing(true);
    try {
      // Map billing cycle to API format
      const billingMap: Record<BillingCycle, string> = {
        MONTHLY: "monthly",
        QUARTERLY: "quarterly",
        SEMIANNUAL: "semiannual",
        YEARLY: "yearly",
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: selectedProduct.slug,
          quantity,
          billingCycle: billingMap[billingCycle],
        }),
      });

      const data = await res.json();

      if (res.ok && data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        setNotification({ type: "error", message: data.error || "Failed to create checkout session" });
      }
    } catch (error) {
      setNotification({ type: "error", message: "An error occurred. Please try again." });
    } finally {
      setSubscribing(false);
    }
  }

  async function openBillingPortal() {
    try {
      const res = await fetch("/api/portal", { method: "POST" });
      const data = await res.json();

      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        setNotification({ type: "error", message: "Unable to open billing portal" });
      }
    } catch {
      setNotification({ type: "error", message: "An error occurred" });
    }
  }

  async function cancelSubscription(subscriptionId: string) {
    if (!confirm("Are you sure you want to cancel this subscription? Your proxies will be deactivated.")) return;

    try {
      const res = await fetch(`/api/subscriptions/${subscriptionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });

      if (!res.ok) throw new Error("Failed to cancel");
      fetchData();
    } catch (err) {
      alert("Failed to cancel subscription");
    }
  }

  const formatPrice = (amount: number) => `$${Number(amount).toFixed(2)}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`p-4 rounded-lg flex justify-between items-center ${
          notification.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
        }`}>
          <p>{notification.message}</p>
          <button onClick={() => setNotification(null)} className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-gray-600">Manage your proxy subscriptions</p>
        </div>
        <div className="flex gap-3">
          {subscriptions.length > 0 && (
            <button
              onClick={openBillingPortal}
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Manage Billing
            </button>
          )}
          <button
            onClick={() => setShowNewOrder(!showNewOrder)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            {showNewOrder ? "Cancel" : "+ New Subscription"}
          </button>
        </div>
      </div>

      {/* New Order Form */}
      {showNewOrder && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">New Subscription</h2>
          </div>

          <div className="p-6">
            {/* Category Tabs */}
            <div className="flex gap-2 mb-6">
              {[
                { value: "datacenter" as ProxyCategory, label: "Datacenter" },
                { value: "residential-rotating" as ProxyCategory, label: "Residential" },
                { value: "residential-sticky" as ProxyCategory, label: "Static Residential" },
              ].map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeCategory === cat.value
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Product Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Select Plan</label>
                {getFilteredProducts().map((product) => (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedProduct?.id === product.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{product.name}</span>
                          {product.highlighted && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Popular</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{product.description}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {product.bandwidth ? `${product.bandwidth}GB` : "Unlimited BW"}
                          </span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {product.ipCount} IP{product.ipCount > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">{formatPrice(product.priceMonthly)}</div>
                        <div className="text-xs text-gray-500">/month</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

                {selectedProduct && (
                  <div className="space-y-4">
                    {/* Billing Cycle */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Billing Period</label>
                      <select
                        value={billingCycle}
                        onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        {BILLING_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Quantity */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                          className="w-20 text-center border border-gray-300 rounded-lg px-3 py-2"
                        />
                        <button
                          onClick={() => setQuantity(Math.min(100, quantity + 1))}
                          className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Pricing */}
                    {pricing && !calculatingPrice && (
                      <div className="border-t pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {selectedProduct.name} × {quantity}
                          </span>
                          <span>{formatPrice(pricing.unitPrice * quantity)}/mo</span>
                        </div>
                        {pricing.totalDiscount > 0 && (
                          <div className="flex justify-between text-sm text-green-600">
                            <span>Discount ({pricing.totalDiscount}%)</span>
                            <span>-{formatPrice(pricing.savings)}</span>
                          </div>
                        )}
                        <div className="border-t pt-2 flex justify-between font-semibold">
                          <span>Total</span>
                          <span className="text-lg">{formatPrice(pricing.totalPrice)}</span>
                        </div>
                        <div className="text-xs text-gray-500 text-right">
                          for {pricing.billingPeriodMonths} month{pricing.billingPeriodMonths > 1 ? "s" : ""}
                        </div>
                      </div>
                    )}

                    {calculatingPrice && (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      </div>
                    )}

                    {/* What you get */}
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">What you get:</p>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• {selectedProduct.ipCount * quantity} proxy credential{selectedProduct.ipCount * quantity > 1 ? "s" : ""}</li>
                        <li>• {selectedProduct.bandwidth ? `${selectedProduct.bandwidth * quantity}GB bandwidth` : "Unlimited bandwidth"}</li>
                        <li>• {selectedProduct.protocols.join(", ")} protocols</li>
                        <li>• Instant activation</li>
                      </ul>
                    </div>

                    <button
                      onClick={createSubscription}
                      disabled={subscribing || !pricing}
                      className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                    >
                      {subscribing ? "Redirecting to checkout..." : "Continue to Payment"}
                    </button>
                    <p className="text-xs text-center text-gray-500">Secure payment via Stripe</p>
                  </div>
                )}

                {!selectedProduct && (
                  <p className="text-gray-500 text-center py-8">Select a plan to continue</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subscriptions List */}
      {subscriptions.length === 0 && !showNewOrder ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No subscriptions yet</h3>
          <p className="text-gray-600 mb-6">Get started by creating your first subscription</p>
          <button
            onClick={() => setShowNewOrder(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700"
          >
            Create Subscription
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((sub) => (
            <div key={sub.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Subscription Header */}
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-gray-900">{sub.product.name}</h3>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        sub.status === "ACTIVE" ? "bg-green-100 text-green-700" :
                        sub.status === "CANCELED" ? "bg-red-100 text-red-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>
                        {sub.status}
                      </span>
                      {sub.quantity > 1 && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          ×{sub.quantity}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {sub.billingCycle} • Expires {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{formatPrice(sub.totalPrice)}</div>
                    <div className="text-xs text-gray-500">/{sub.billingCycle.toLowerCase()}</div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Proxies</p>
                    <p className="text-lg font-semibold text-gray-900">{sub.proxies.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Active</p>
                    <p className="text-lg font-semibold text-green-600">
                      {sub.proxies.filter(p => p.status === "ACTIVE").length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Type</p>
                    <p className="text-lg font-semibold text-gray-900">{sub.product.sessionType}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setExpandedSub(expandedSub === sub.id ? null : sub.id)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                  >
                    {expandedSub === sub.id ? "Hide Proxies" : "View Proxies"}
                  </button>
                  {sub.status === "ACTIVE" && (
                    <button
                      onClick={() => cancelSubscription(sub.id)}
                      className="px-4 py-2 text-red-600 border border-red-200 rounded-lg font-medium hover:bg-red-50 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Proxy List */}
              {expandedSub === sub.id && (
                <div className="border-t border-gray-200 p-6 bg-gray-50">
                  <h4 className="font-medium text-gray-900 mb-4">Proxy Credentials</h4>
                  <div className="space-y-3">
                    {sub.proxies.map((proxy, idx) => (
                      <div key={proxy.id} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Proxy #{idx + 1}</p>
                            <p className="font-mono text-sm">
                              {proxy.host}:{proxy.port}
                            </p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            proxy.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                          }`}>
                            {proxy.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-gray-100">
                          <div>
                            <p className="text-xs text-gray-500">Username</p>
                            <p className="font-mono text-sm">{proxy.username}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Password</p>
                            <p className="font-mono text-sm">{proxy.password}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    }>
      <SubscriptionsContent />
    </Suspense>
  );
}
