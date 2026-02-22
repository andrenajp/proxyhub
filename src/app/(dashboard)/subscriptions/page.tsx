"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  proxyType: string;
  priceMonthly: number;
  priceYearly: number | null;
  bandwidth: number | null;
  ipCount: number;
  locations: string[];
}

interface Subscription {
  id: string;
  status: string;
  billingCycle: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  product: Product;
  proxiesCount: number;
  activeProxiesCount: number;
  maxProxies: number;
}

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProducts, setShowProducts] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [subsRes, productsRes] = await Promise.all([
        fetch("/api/subscriptions"),
        fetch("/api/products"),
      ]);

      if (subsRes.ok) {
        setSubscriptions(await subsRes.json());
      }
      if (productsRes.ok) {
        setProducts(await productsRes.json());
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function createSubscription(productId: string) {
    try {
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, billingCycle: "MONTHLY" }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create subscription");
      }

      setShowProducts(false);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  async function createProxy(subscriptionId: string) {
    try {
      const response = await fetch("/api/proxies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create proxy");
      }

      fetchData();
      alert("Proxy created successfully!");
    } catch (err) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  async function cancelSubscription(subscriptionId: string) {
    if (!confirm("Are you sure you want to cancel this subscription?")) return;

    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });

      if (!response.ok) throw new Error("Failed to cancel subscription");
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Subscriptions</h1>
        <div className="text-center py-12 text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Subscriptions</h1>
        <Button onClick={() => setShowProducts(!showProducts)}>
          {showProducts ? "Hide Products" : "New Subscription"}
        </Button>
      </div>

      {/* Products Grid */}
      {showProducts && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Available Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <Card key={product.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                  <CardDescription>{product.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="font-medium">{product.proxyType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">IPs</span>
                      <span className="font-medium">{product.ipCount}</span>
                    </div>
                    {product.bandwidth && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Bandwidth</span>
                        <span className="font-medium">{product.bandwidth}GB</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Locations</span>
                      <span className="font-medium">{product.locations.length}</span>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <div className="text-2xl font-bold mb-2">
                      ${product.priceMonthly}
                      <span className="text-sm font-normal text-gray-500">/month</span>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => createSubscription(product.id)}
                    >
                      Subscribe
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Subscriptions List */}
      {subscriptions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500 mb-4">No subscriptions yet.</p>
            <Button onClick={() => setShowProducts(true)}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((sub) => (
            <Card key={sub.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{sub.product.name}</CardTitle>
                    <CardDescription>
                      {sub.billingCycle} - Expires{" "}
                      {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      sub.status === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : sub.status === "CANCELED"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Proxies</p>
                    <p className="font-medium">
                      {sub.proxiesCount} / {sub.maxProxies}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Active</p>
                    <p className="font-medium">{sub.activeProxiesCount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium">{sub.product.proxyType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-medium">${sub.product.priceMonthly}/mo</p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  {sub.status === "ACTIVE" && sub.proxiesCount < sub.maxProxies && (
                    <Button size="sm" onClick={() => createProxy(sub.id)}>
                      Add Proxy
                    </Button>
                  )}
                  {sub.status === "ACTIVE" && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => cancelSubscription(sub.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
