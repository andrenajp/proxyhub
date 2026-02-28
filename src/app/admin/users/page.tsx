"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
  _count: {
    subscriptions: number;
    proxies: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-void)]">Users</h1>
          <p className="text-[var(--color-slate)] mt-1">{users.length} total users</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[var(--color-pure)] border-brutal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[var(--color-void)] text-[var(--color-pure)]">
              <tr>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">User</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Role</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Subscriptions</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Proxies</th>
                <th className="px-6 py-4 text-left font-display font-semibold text-sm">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-mist)]">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[var(--color-snow)] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[var(--color-void)] flex items-center justify-center text-[var(--color-accent)] font-bold">
                        {user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-[var(--color-void)]">{user.name || "No name"}</p>
                        <p className="text-sm text-[var(--color-slate)]">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-bold ${
                      user.role === "ADMIN"
                        ? "bg-[var(--color-accent)] text-[var(--color-void)]"
                        : "bg-[var(--color-mist)] text-[var(--color-slate)]"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[var(--color-void)]">{user._count.subscriptions}</td>
                  <td className="px-6 py-4 text-[var(--color-void)]">{user._count.proxies}</td>
                  <td className="px-6 py-4 text-[var(--color-slate)]">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="p-12 text-center text-[var(--color-slate)]">No users found</div>
        )}
      </div>
    </div>
  );
}
