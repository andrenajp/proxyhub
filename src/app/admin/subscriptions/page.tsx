"use client";

import { useEffect, useState } from "react";

interface Subscription {
  id: string;
  status: string;
  quantity: number;
  totalPrice: number;
  billingCycle: string;
  currentPeriodEnd: string;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
  product: {
    name: string;
    proxyType: string;
  };
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "bg-[var(--color-success)] text-[var(--color-void)]",
  PENDING: "bg-[var(--color-accent)] text-[var(--color-void)]",
  PAST_DUE: "bg-[var(--color-warning)] text-[var(--color-void)]",
  CANCELED: "bg-[var(--color-mist)] text-[var(--color-slate)]",
  UNPAID: "bg-[var(--color-error)] text-[var(--color-pure)]",
  PAUSED: "bg-[var(--color-secondary)] text-[var(--color-pure)]",
};

const CYCLE_LABELS: Record<string, string> = {
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  SEMIANNUAL: "Semi-annual",
  YEARLY: "Yearly",
};

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    fetch("/api/admin/subscriptions")
      .then((res) => res.json())
      .then((data) => {
        setSubscriptions(data);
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

  const filteredSubs = filter === "ALL"
    ? subscriptions
    : subscriptions.filter((s) => s.status === filter);

  const activeCount = subscriptions.filter((s) => s.status === "ACTIVE").length;
  const totalMRR = subscriptions
    .filter((s) => s.status === "ACTIVE")
    .reduce((sum, s) => sum + Number(s.totalPrice), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-void)]">Subscriptions</h1>
          <p className="text-[var(--color-slate)] mt-1">
            {subscriptions.length} total, {activeCount} active · MRR: ${totalMRR.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {["ALL", "ACTIVE", "PENDING", "PAST_DUE", "CANCELED"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 text-sm font-semibold transition-colors ${
              filter === status
                ? "bg-[var(--color-void)] text-[var(--color-pure)]"
                : "bg-[var(--color-pure)] border-brutal text-[var(--color-void)] hover:bg-[var(--color-mist)]"
            }`}
          >
            {status === "ALL" ? "All" : status.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Subscriptions Table */}
      <div className="bg-[var(--color-pure)] border-brutal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[var(--color-void)] text-[var(--color-pure)]">
              <tr>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Customer</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Product</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Status</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Price</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Billing</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Renews</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-mist)]">
              {filteredSubs.map((sub) => (
                <tr key={sub.id} className="hover:bg-[var(--color-snow)] transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-[var(--color-void)]">
                        {sub.user.name || "No name"}
                      </p>
                      <p className="text-sm text-[var(--color-slate)]">{sub.user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-[var(--color-void)]">{sub.product.name}</p>
                      <p className="text-sm text-[var(--color-slate)]">
                        {sub.quantity}x {sub.product.proxyType}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-bold ${STATUS_COLORS[sub.status] || "bg-[var(--color-mist)] text-[var(--color-slate)]"}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-display font-bold text-[var(--color-accent)]">
                      ${Number(sub.totalPrice).toFixed(2)}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-[var(--color-void)]">
                    {CYCLE_LABELS[sub.billingCycle] || sub.billingCycle}
                  </td>
                  <td className="px-6 py-4 text-[var(--color-slate)]">
                    {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredSubs.length === 0 && (
          <div className="p-12 text-center text-[var(--color-slate)]">
            {filter === "ALL" ? "No subscriptions found" : `No ${filter.toLowerCase()} subscriptions`}
          </div>
        )}
      </div>
    </div>
  );
}
