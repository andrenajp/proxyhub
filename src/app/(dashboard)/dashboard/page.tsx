import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  // Fetch user stats
  const [subscriptionsCount, proxiesCount, activeProxiesCount] = await Promise.all([
    db.subscription.count({
      where: { userId: session.user.id, status: "ACTIVE" },
    }),
    db.proxy.count({
      where: { userId: session.user.id },
    }),
    db.proxy.count({
      where: { userId: session.user.id, status: "ACTIVE" },
    }),
  ]);

  // Fetch recent proxies
  const recentProxies = await db.proxy.findMany({
    where: { userId: session.user.id },
    include: {
      provider: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="px-4 sm:px-0">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Subscriptions</CardDescription>
            <CardTitle className="text-3xl">{subscriptionsCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/subscriptions" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Proxies</CardDescription>
            <CardTitle className="text-3xl">{proxiesCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/proxies" className="text-sm text-blue-600 hover:underline">
              Manage proxies
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Proxies</CardDescription>
            <CardTitle className="text-3xl">{activeProxiesCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-sm text-green-600">
              {proxiesCount > 0 ? Math.round((activeProxiesCount / proxiesCount) * 100) : 0}% active
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Recent Proxies */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Proxies</CardTitle>
          <CardDescription>Your latest proxy configurations</CardDescription>
        </CardHeader>
        <CardContent>
          {recentProxies.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <p>No proxies yet.</p>
              <Link href="/subscriptions" className="text-blue-600 hover:underline mt-2 inline-block">
                Get started with a subscription
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Host
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Provider
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentProxies.map((proxy) => (
                    <tr key={proxy.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-mono">
                        {proxy.host}:{proxy.port}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {proxy.provider.name}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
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
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {new Date(proxy.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
