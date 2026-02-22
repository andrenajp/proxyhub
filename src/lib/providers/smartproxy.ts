/**
 * Smartproxy (Decodo) Provider Adapter
 *
 * API Documentation: https://github.com/Smartproxy/Smartproxy-API
 * Base URL: https://api.decodo.com/v1 (previously api.smartproxy.com/v1)
 *
 * Authentication Flow:
 * 1. POST /auth/ with username/password
 * 2. Receive user_id and token
 * 3. Use token in Authorization header for subsequent requests
 */

import type {
  IProxyProvider,
  SmartproxyCredentials,
  ProviderSubscription,
  ProviderEndpoint,
  ProviderHealth,
} from "./types";

interface AuthResponse {
  user_id: string;
  token: string;
}

interface SubUser {
  id: string;
  username: string;
  traffic_used: number;
  traffic_limit: number;
  service_type: string;
  created_at: string;
}

interface WhitelistedIP {
  id: string;
  ip: string;
  created_at: string;
}

interface Subscription {
  traffic_limit: number;
  traffic_used: number;
  users_limit: number;
  ip_address_limit: number;
  valid_from: string;
  valid_to: string;
  service_type: string;
}

interface Endpoint {
  type: string;
  hostname: string;
  port_range_start: number;
  port_range_end: number;
  country?: string;
}

export class SmartproxyAdapter implements IProxyProvider {
  readonly name = "Smartproxy";

  private apiUrl: string;
  private username: string;
  private password: string;

  private userId: string | null = null;
  private token: string | null = null;
  private tokenExpiresAt: Date | null = null;

  constructor(credentials: SmartproxyCredentials) {
    this.apiUrl = credentials.apiUrl || "https://api.decodo.com/v1";
    this.username = credentials.username;
    this.password = credentials.password;
  }

  // ============================================
  // AUTHENTICATION
  // ============================================

  async authenticate(): Promise<void> {
    const response = await fetch(`${this.apiUrl}/auth/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: this.username,
        password: this.password,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Smartproxy auth failed: ${response.status} - ${error}`);
    }

    const data: AuthResponse = await response.json();

    this.userId = data.user_id;
    this.token = data.token;
    // Token typically valid for 24h, refresh at 23h
    this.tokenExpiresAt = new Date(Date.now() + 23 * 60 * 60 * 1000);
  }

  isAuthenticated(): boolean {
    if (!this.token || !this.tokenExpiresAt) return false;
    return new Date() < this.tokenExpiresAt;
  }

  private async ensureAuthenticated(): Promise<void> {
    if (!this.isAuthenticated()) {
      await this.authenticate();
    }
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    await this.ensureAuthenticated();

    const url = `${this.apiUrl}${endpoint}`;

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(
        `Smartproxy API error: ${method} ${endpoint} - ${response.status} - ${error}`
      );
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // ============================================
  // SUB-USER MANAGEMENT (Proxy Users)
  // ============================================

  async createSubUser(
    username: string,
    password: string,
    trafficLimit?: number
  ): Promise<string> {
    const response = await this.request<{ id: string }>(
      "POST",
      `/users/${this.userId}/sub-users`,
      {
        username,
        password,
        service_type: "residential", // Default, can be parameterized
        traffic_limit: trafficLimit,
      }
    );

    return response.id;
  }

  async deleteSubUser(subUserId: string): Promise<void> {
    await this.request("DELETE", `/users/${this.userId}/sub-users/${subUserId}`);
  }

  async updateSubUser(
    subUserId: string,
    updates: { trafficLimit?: number; password?: string }
  ): Promise<void> {
    await this.request("PUT", `/users/${this.userId}/sub-users/${subUserId}`, {
      traffic_limit: updates.trafficLimit,
      password: updates.password,
    });
  }

  async getSubUserTraffic(username: string): Promise<{ used: number; limit: number }> {
    const response = await this.request<{ traffic_used: number; traffic_limit: number }>(
      "GET",
      `/users/${this.userId}/sub-users/${username}/traffic`
    );

    return {
      used: response.traffic_used,
      limit: response.traffic_limit,
    };
  }

  async listSubUsers(): Promise<Array<{ id: string; username: string; trafficUsed: number }>> {
    const response = await this.request<SubUser[]>(
      "GET",
      `/users/${this.userId}/sub-users`
    );

    return response.map((user) => ({
      id: user.id,
      username: user.username,
      trafficUsed: user.traffic_used,
    }));
  }

  // ============================================
  // IP WHITELISTING
  // ============================================

  async addWhitelistedIP(ip: string): Promise<string> {
    const response = await this.request<{ id: string }>(
      "POST",
      `/users/${this.userId}/whitelisted-ips`,
      {
        IPAddressList: [ip],
      }
    );

    return response.id;
  }

  async removeWhitelistedIP(id: string): Promise<void> {
    await this.request("DELETE", `/users/${this.userId}/whitelisted-ips/${id}`);
  }

  async listWhitelistedIPs(): Promise<Array<{ id: string; ip: string }>> {
    const response = await this.request<WhitelistedIP[]>(
      "GET",
      `/users/${this.userId}/whitelisted-ips`
    );

    return response.map((item) => ({
      id: item.id,
      ip: item.ip,
    }));
  }

  // ============================================
  // ACCOUNT INFO
  // ============================================

  async getSubscription(): Promise<ProviderSubscription> {
    const response = await this.request<Subscription[]>(
      "GET",
      `/users/${this.userId}/subscriptions`
    );

    // Usually returns an array, take the first active one
    const sub = response[0];

    if (!sub) {
      throw new Error("No active subscription found");
    }

    return {
      trafficLimit: sub.traffic_limit,
      trafficUsed: sub.traffic_used,
      usersLimit: sub.users_limit,
      validFrom: new Date(sub.valid_from),
      validTo: new Date(sub.valid_to),
      serviceType: sub.service_type,
    };
  }

  async getEndpoints(type?: string): Promise<ProviderEndpoint[]> {
    const endpoint = type ? `/endpoints?type=${type}` : "/endpoints";

    const response = await this.request<Endpoint[]>("GET", endpoint);

    return response.map((ep) => ({
      type: ep.type,
      hostname: ep.hostname,
      ports: this.generatePortRange(ep.port_range_start, ep.port_range_end),
      country: ep.country,
    }));
  }

  private generatePortRange(start: number, end: number): number[] {
    // Don't generate all ports, just return start and end for reference
    return [start, end];
  }

  // ============================================
  // HEALTH CHECK
  // ============================================

  async healthCheck(): Promise<ProviderHealth> {
    const startTime = Date.now();

    try {
      await this.ensureAuthenticated();

      // Quick subscription check to verify API is working
      await this.getSubscription();

      const latencyMs = Date.now() - startTime;

      return {
        status: latencyMs < 2000 ? "healthy" : "degraded",
        latencyMs,
        lastChecked: new Date(),
        message: "API responding normally",
      };
    } catch (error) {
      return {
        status: "down",
        latencyMs: Date.now() - startTime,
        lastChecked: new Date(),
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

// Factory function
export function createSmartproxyAdapter(): SmartproxyAdapter {
  const credentials: SmartproxyCredentials = {
    apiUrl: process.env.SMARTPROXY_API_URL || "https://api.decodo.com/v1",
    username: process.env.SMARTPROXY_USERNAME || "",
    password: process.env.SMARTPROXY_PASSWORD || "",
  };

  if (!credentials.username || !credentials.password) {
    throw new Error(
      "Smartproxy credentials not configured. Set SMARTPROXY_USERNAME and SMARTPROXY_PASSWORD."
    );
  }

  return new SmartproxyAdapter(credentials);
}
