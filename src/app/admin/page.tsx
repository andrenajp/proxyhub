"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  newMessages: number;
  recentUsers: Array<{
    id: string;
    name: string | null;
    email: string;
    createdAt: string;
  }>;
  recentSubscriptions: Array<{
    id: string;
    status: string;
    totalPrice: number;
    user: { name: string | null; email: string };
    product: { name: string };
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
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

  const statCards = [
    {
      label: "Total Users",
      value: stats?.totalUsers || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: "accent",
      href: "/admin/users",
    },
    {
      label: "Active Subscriptions",
      value: stats?.activeSubscriptions || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "success",
      href: "/admin/subscriptions",
    },
    {
      label: "Total Revenue",
      value: `$${(stats?.totalRevenue || 0).toFixed(2)}`,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "secondary",
      href: "/admin/subscriptions",
    },
    {
      label: "New Messages",
      value: stats?.newMessages || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: "accent",
      href: "/admin/messages",
    },
  ];

  const colorMap: Record<string, string> = {
    accent: "bg-[var(--color-accent)] text-[var(--color-void)]",
    success: "bg-[var(--color-success)] text-[var(--color-void)]",
    secondary: "bg-[var(--color-secondary)] text-[var(--color-pure)]",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--color-void)]">Admin Dashboard</h1>
        <p className="text-[var(--color-slate)] mt-1">Overview of your ProxyHub business</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-[var(--color-pure)] border-brutal p-6 hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform group"
            style={{ boxShadow: "2px 2px 0 var(--color-mist)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${colorMap[stat.color]} flex items-center justify-center`}>
                {stat.icon}
              </div>
              <svg className="w-5 h-5 text-[var(--color-mist)] group-hover:text-[var(--color-accent)] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
            <p className="text-sm text-[var(--color-slate)] mb-1">{stat.label}</p>
            <p className="font-display text-2xl font-bold text-[var(--color-void)]">{stat.value}</p>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Users */}
        <div className="bg-[var(--color-pure)] border-brutal p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-lg text-[var(--color-void)]">Recent Users</h2>
            <Link href="/admin/users" className="text-sm text-[var(--color-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {stats?.recentUsers?.length ? (
              stats.recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-3 border-b border-[var(--color-mist)] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[var(--color-void)] flex items-center justify-center text-[var(--color-accent)] font-bold">
                      {user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-[var(--color-void)]">{user.name || "No name"}</p>
                      <p className="text-sm text-[var(--color-slate)]">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--color-slate)]">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-[var(--color-slate)] text-center py-8">No users yet</p>
            )}
          </div>
        </div>

        {/* Recent Subscriptions */}
        <div className="bg-[var(--color-pure)] border-brutal p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-lg text-[var(--color-void)]">Recent Subscriptions</h2>
            <Link href="/admin/subscriptions" className="text-sm text-[var(--color-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {stats?.recentSubscriptions?.length ? (
              stats.recentSubscriptions.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between py-3 border-b border-[var(--color-mist)] last:border-0">
                  <div>
                    <p className="font-medium text-[var(--color-void)]">{sub.product.name}</p>
                    <p className="text-sm text-[var(--color-slate)]">
                      {sub.user.name || sub.user.email}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-bold text-[var(--color-accent)]">
                      ${Number(sub.totalPrice).toFixed(2)}
                    </p>
                    <span className={`text-xs px-2 py-0.5 ${
                      sub.status === "ACTIVE" ? "bg-[var(--color-success)]/10 text-[var(--color-success)]" : "bg-[var(--color-mist)] text-[var(--color-slate)]"
                    }`}>
                      {sub.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[var(--color-slate)] text-center py-8">No subscriptions yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-[var(--color-void)] border-brutal p-6 grain">
        <h2 className="font-display font-bold text-lg text-[var(--color-pure)] mb-6">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/admin/products"
            className="px-6 py-3 bg-[var(--color-accent)] text-[var(--color-void)] font-display font-semibold hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform"
            style={{ boxShadow: "2px 2px 0 var(--color-pure)" }}
          >
            Manage Products
          </Link>
          <Link
            href="/admin/messages"
            className="px-6 py-3 bg-[var(--color-pure)] text-[var(--color-void)] font-display font-semibold border-brutal hover:bg-[var(--color-mist)] transition-colors"
          >
            View Messages
          </Link>
          <Link
            href="/"
            className="px-6 py-3 text-[var(--color-fog)] font-display font-semibold hover:text-[var(--color-pure)] transition-colors"
          >
            View Site
          </Link>
        </div>
      </div>
    </div>
  );
}
