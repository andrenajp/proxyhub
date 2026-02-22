"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Proxy {
  id: string;
  host: string;
  port: number;
  username: string | null;
  password: string | null;
  protocol: string;
  status: string;
  country: string | null;
  bandwidthUsed: string;
  bandwidthLimit: string | null;
  provider: {
    name: string;
  };
  subscription: {
    product: {
      name: string;
    };
  } | null;
  createdAt: string;
}

export default function ProxiesPage() {
  const [proxies, setProxies] = useState<Proxy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProxies();
  }, []);

  async function fetchProxies() {
    try {
      const response = await fetch("/api/proxies");
      if (!response.ok) throw new Error("Failed to fetch proxies");
      const data = await response.json();
      setProxies(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  async function regeneratePassword(proxyId: string) {
    try {
      const response = await fetch(`/api/proxies/${proxyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate-password" }),
      });
      if (!response.ok) throw new Error("Failed to regenerate password");
      fetchProxies();
    } catch (err) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  async function deleteProxy(proxyId: string) {
    if (!confirm("Are you sure you want to delete this proxy?")) return;

    try {
      const response = await fetch(`/api/proxies/${proxyId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete proxy");
      fetchProxies();
    } catch (err) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Proxies</h1>
        <div className="text-center py-12 text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Proxies</h1>
        <div className="text-center py-12 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Proxies</h1>
      </div>

      {proxies.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500 mb-4">No proxies yet.</p>
            <Button onClick={() => (window.location.href = "/subscriptions")}>
              Get a subscription
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {proxies.map((proxy) => (
            <Card key={proxy.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-mono">
                      {proxy.host}:{proxy.port}
                    </CardTitle>
                    <CardDescription>
                      {proxy.provider.name} - {proxy.subscription?.product.name || "N/A"}
                    </CardDescription>
                  </div>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      proxy.status === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : proxy.status === "PROVISIONING"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {proxy.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Protocol</p>
                    <p className="font-medium">{proxy.protocol}</p>
                  </div>
                  {proxy.country && (
                    <div>
                      <p className="text-sm text-gray-500">Country</p>
                      <p className="font-medium">{proxy.country}</p>
                    </div>
                  )}
                  {proxy.username && (
                    <div>
                      <p className="text-sm text-gray-500">Username</p>
                      <p className="font-mono text-sm">{proxy.username}</p>
                    </div>
                  )}
                  {proxy.password && (
                    <div>
                      <p className="text-sm text-gray-500">Password</p>
                      <p className="font-mono text-sm">
                        {proxy.password.slice(0, 4)}****
                        <button
                          onClick={() => copyToClipboard(proxy.password!)}
                          className="ml-2 text-blue-600 hover:underline text-xs"
                        >
                          Copy
                        </button>
                      </p>
                    </div>
                  )}
                </div>

                {/* Connection string */}
                <div className="bg-gray-50 p-3 rounded-md mb-4">
                  <p className="text-sm text-gray-500 mb-1">Connection string</p>
                  <code className="text-sm break-all">
                    {proxy.protocol.toLowerCase()}://{proxy.username}:{proxy.password}@{proxy.host}:{proxy.port}
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `${proxy.protocol.toLowerCase()}://${proxy.username}:${proxy.password}@${proxy.host}:${proxy.port}`
                      )
                    }
                    className="ml-2 text-blue-600 hover:underline text-xs"
                  >
                    Copy
                  </button>
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => regeneratePassword(proxy.id)}
                  >
                    Regenerate Password
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteProxy(proxy.id)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
