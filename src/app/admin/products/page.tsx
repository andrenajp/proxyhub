"use client";

import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  proxyType: string;
  sessionType: string;
  priceMonthly: number;
  bandwidth: number | null;
  ipCount: number;
  active: boolean;
  highlighted: boolean;
  _count: {
    subscriptions: number;
  };
}

const TYPE_LABELS: Record<string, string> = {
  RESIDENTIAL: "Residential",
  DATACENTER: "Datacenter",
  MOBILE: "Mobile",
  ISP: "ISP",
};

const SESSION_LABELS: Record<string, string> = {
  ROTATING: "Rotating",
  STICKY: "Sticky/Static",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-[3px] border-[var(--color-mist)] border-t-[var(--color-accent)] rounded-full animate-spin" />
      </div>
    );
  }

  const activeCount = products.filter((p) => p.active).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-void)]">Products</h1>
          <p className="text-[var(--color-slate)] mt-1">
            {products.length} total products, {activeCount} active
          </p>
        </div>
        <button
          className="px-6 py-3 bg-[var(--color-accent)] text-[var(--color-void)] font-display font-semibold hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform"
          style={{ boxShadow: "2px 2px 0 var(--color-void)" }}
          onClick={() => alert("Product creation coming soon")}
        >
          + Add Product
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className={`bg-[var(--color-pure)] border-brutal p-6 ${
              !product.active ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="font-display text-xl font-bold text-[var(--color-void)]">
                    {product.name}
                  </h2>
                  {product.highlighted && (
                    <span className="px-2 py-0.5 bg-[var(--color-accent)] text-[var(--color-void)] text-xs font-bold">
                      POPULAR
                    </span>
                  )}
                  {!product.active && (
                    <span className="px-2 py-0.5 bg-[var(--color-mist)] text-[var(--color-slate)] text-xs font-bold">
                      INACTIVE
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--color-slate)] mb-4">/{product.slug}</p>

                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-[var(--color-fog)]">Type:</span>{" "}
                    <span className="text-[var(--color-void)] font-medium">
                      {TYPE_LABELS[product.proxyType] || product.proxyType}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--color-fog)]">Session:</span>{" "}
                    <span className="text-[var(--color-void)] font-medium">
                      {SESSION_LABELS[product.sessionType] || product.sessionType}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--color-fog)]">Category:</span>{" "}
                    <span className="text-[var(--color-void)] font-medium">{product.category}</span>
                  </div>
                  <div>
                    <span className="text-[var(--color-fog)]">Bandwidth:</span>{" "}
                    <span className="text-[var(--color-void)] font-medium">
                      {product.bandwidth ? `${product.bandwidth} GB` : "Unlimited"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--color-fog)]">IPs:</span>{" "}
                    <span className="text-[var(--color-void)] font-medium">{product.ipCount}</span>
                  </div>
                </div>
              </div>

              <div className="text-right ml-6">
                <p className="font-display text-2xl font-bold text-[var(--color-accent)]">
                  ${Number(product.priceMonthly).toFixed(2)}
                </p>
                <p className="text-sm text-[var(--color-slate)]">/month</p>
                <p className="mt-2 text-sm text-[var(--color-fog)]">
                  {product._count.subscriptions} subscriptions
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[var(--color-mist)]">
              <button
                className="px-4 py-2 border-brutal text-[var(--color-void)] text-sm font-semibold hover:bg-[var(--color-mist)] transition-colors"
                onClick={() => alert("Edit coming soon")}
              >
                Edit
              </button>
              <button
                className="px-4 py-2 text-sm text-[var(--color-slate)] hover:text-[var(--color-void)] transition-colors"
                onClick={() => alert("Toggle status coming soon")}
              >
                {product.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}

        {products.length === 0 && (
          <div className="bg-[var(--color-pure)] border-brutal p-12 text-center">
            <svg className="w-16 h-16 text-[var(--color-mist)] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-[var(--color-slate)]">No products found. Create your first product to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
