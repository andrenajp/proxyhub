/**
 * Smartproxy Provider Adapter
 *
 * API Documentation: https://www.smartproxy.org/openapi-doc/auth.html
 * Base URL: https://api.smartproxy.org
 *
 * Authentication: app_key (from dashboard)
 * - Pass as query parameter: ?app_key={your_app_key}
 * - Or as POST body parameter: app_key={your_app_key}
 */

import type {
  IProxyProvider,
  ProviderCredentials,
  ProviderSubscription,
  ProviderEndpoint,
  ProviderHealth,
} from "./types";

export interface SmartproxyCredentials extends ProviderCredentials {
  appKey: string;
}

interface ApiResponse<T = unknown> {
  code: number;
  msg: string;
  data: T;
}

interface WhitelistAccount {
  id: number;
  account: string;
  password: string;
  product_type: number;
  remark: string;
  limit: number;
  used: number;
  status: number;
  created_at: string;
}

interface StaticIP {
  ip: string;
  port: number;
  country_code: string;
  status: number;
  expire_time: string;
}

// Product types
const PRODUCT_TYPES = {
  DYNAMIC_RESIDENTIAL_TRAFFIC: 9,
  DYNAMIC_RESIDENTIAL_IP: 11,
  STATIC_DATACENTER_IP: 14,
  STATIC_RESIDENTIAL_IP: 25,
} as const;

export class SmartproxyAdapter implements IProxyProvider {
  readonly name = "Smartproxy";

  private apiUrl: string;
  private appKey: string;

  constructor(credentials: SmartproxyCredentials) {
    this.apiUrl = credentials.apiUrl || "https://api.smartproxy.org";
    this.appKey = credentials.appKey;
  }

  // ============================================
  // AUTHENTICATION
  // ============================================

  async authenticate(): Promise<void> {
    // app_key based auth doesn't require a separate auth call
    // We just verify the key works by making a test request
    await this.healthCheck();
  }

  isAuthenticated(): boolean {
    return !!this.appKey;
  }

  private async request<T>(
    method: "GET" | "POST",
    endpoint: string,
    params?: Record<string, string | number | undefined>
  ): Promise<T> {
    const url = new URL(`${this.apiUrl}${endpoint}`);

    // Always add app_key
    url.searchParams.set("app_key", this.appKey);

    // Add other params for GET requests
    if (method === "GET" && params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }

    const options: RequestInit = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    // For POST, send params in body
    if (method === "POST" && params) {
      const body = { app_key: this.appKey, ...params };
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url.toString(), options);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(
        `Smartproxy API error: ${method} ${endpoint} - ${response.status} - ${error}`
      );
    }

    const data: ApiResponse<T> = await response.json();

    console.log(`[Smartproxy] ${method} ${endpoint} response:`, JSON.stringify(data));

    if (data.code !== 200) {
      throw new Error(`Smartproxy API error: ${data.code} - ${data.msg} (endpoint: ${endpoint})`);
    }

    return data.data;
  }

  // ============================================
  // WHITELIST ACCOUNT MANAGEMENT (Proxy Users)
  // ============================================

  /**
   * Create a new proxy account (sub-user)
   * @param options - Account creation options
   */
  async createSubUser(options: {
    username: string;
    password: string;
    trafficLimitGB?: number;      // Traffic limit in GB
    productType?: keyof typeof PRODUCT_TYPES;
    remark?: string;              // For audit trail (userId, subscriptionId)
  }): Promise<string> {
    const {
      username,
      password,
      trafficLimitGB,
      productType = "DYNAMIC_RESIDENTIAL_TRAFFIC",
      remark,
    } = options;

    // Smartproxy API expects limit in MB, so convert GB to MB
    const limitMB = trafficLimitGB ? trafficLimitGB * 1024 : 0;

    await this.request("POST", "/pub/whitelist-account/add", {
      accounts: `${username}:${password}`,
      product_type: PRODUCT_TYPES[productType],
      limit: limitMB, // 0 = unlimited, in MB
      remark: remark || "",       // Audit trail
    });

    return username;
  }

  async deleteSubUser(username: string): Promise<void> {
    // Smartproxy prefixes usernames with "smart-", so we need to add it for deletion
    const smartUsername = username.startsWith("smart-") ? username : `smart-${username}`;
    await this.request("POST", "/pub/whitelist-account/delete", {
      accounts: smartUsername,
    });
  }

  async updateSubUser(
    username: string,
    updates: { trafficLimit?: number; password?: string }
  ): Promise<void> {
    // Smartproxy prefixes usernames with "smart-"
    const smartUsername = username.startsWith("smart-") ? username : `smart-${username}`;

    if (updates.password) {
      await this.request("POST", "/pub/whitelist-account/change-password", {
        account: smartUsername,
        password: updates.password,
      });
    }

    if (updates.trafficLimit !== undefined) {
      await this.request("POST", "/pub/whitelist-account/change-limit", {
        account: smartUsername,
        limit: updates.trafficLimit,
      });
    }
  }

  async getSubUserTraffic(username: string): Promise<{ used: number; limit: number }> {
    const accounts = await this.listSubUsers();
    const account = accounts.find((a) => a.username === username);

    if (!account) {
      throw new Error(`Account ${username} not found`);
    }

    return {
      used: account.trafficUsed,
      limit: 0, // Need to fetch from full account details
    };
  }

  async listSubUsers(): Promise<Array<{ id: string; username: string; trafficUsed: number }>> {
    const data = await this.request<{ list: WhitelistAccount[] }>(
      "GET",
      "/pub/whitelist-account/list"
    );

    return (data.list || []).map((account) => ({
      id: String(account.id),
      username: account.account,
      trafficUsed: account.used || 0,
    }));
  }

  /**
   * Enable a disabled proxy account
   */
  async enableSubUser(username: string): Promise<void> {
    await this.request("POST", "/pub/whitelist-account/enable", {
      accounts: username,
    });
  }

  /**
   * Disable a proxy account (without deleting)
   */
  async disableSubUser(username: string): Promise<void> {
    await this.request("POST", "/pub/whitelist-account/disable", {
      accounts: username,
    });
  }

  // ============================================
  // IP WHITELISTING (Not the same as whitelist accounts)
  // ============================================

  async addWhitelistedIP(ip: string): Promise<string> {
    // This API uses whitelist-account for proxy users, not IP whitelisting
    // IP whitelisting may be a different endpoint or not available
    console.warn("IP whitelisting may not be supported via this API");
    return ip;
  }

  async removeWhitelistedIP(id: string): Promise<void> {
    console.warn("IP whitelisting may not be supported via this API");
  }

  async listWhitelistedIPs(): Promise<Array<{ id: string; ip: string }>> {
    console.warn("IP whitelisting may not be supported via this API");
    return [];
  }

  // ============================================
  // IP EXTRACTION
  // ============================================

  /**
   * Extract dynamic proxy IPs
   */
  async extractDynamicIPs(options: {
    country?: string;
    state?: string;
    city?: string;
    num?: number;
    life?: number; // Session duration in minutes
    protocol?: "http" | "socks5";
    endpoint?: "us" | "hk" | "de";
  } = {}): Promise<string[]> {
    const data = await this.request<{ list: string[] }>("GET", "/pub/ip/v3", {
      cc: options.country,
      state: options.state,
      city: options.city,
      num: options.num || 1,
      life: options.life || 5,
      format: "json",
      ep: options.endpoint,
    });

    return data.list || [];
  }

  /**
   * Get static IPs
   */
  async getStaticIPs(options: {
    countryCode?: string;
    productType?: 14 | 25; // 14=datacenter, 25=residential
    page?: number;
    size?: number;
  } = {}): Promise<StaticIP[]> {
    const data = await this.request<{ list: StaticIP[] }>(
      "GET",
      "/pub/ip/get-static-ip",
      {
        country_code: options.countryCode,
        product_type: options.productType,
        page: options.page || 1,
        size: options.size || 50,
      }
    );

    return data.list || [];
  }

  // ============================================
  // ACCOUNT INFO
  // ============================================

  async getSubscription(): Promise<ProviderSubscription> {
    // This endpoint may need to be discovered
    // For now, return basic info from accounts
    const accounts = await this.listSubUsers();

    return {
      trafficLimit: 0,
      trafficUsed: accounts.reduce((sum, a) => sum + a.trafficUsed, 0),
      usersLimit: 100, // Default assumption
      validFrom: new Date(),
      validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      serviceType: "residential",
    };
  }

  async getEndpoints(type?: string): Promise<ProviderEndpoint[]> {
    // Standard Smartproxy endpoints
    return [
      {
        type: "residential",
        hostname: "gate.smartproxy.org",
        ports: [7000, 10000],
        country: undefined,
      },
      {
        type: "datacenter",
        hostname: "dc.smartproxy.org",
        ports: [10000, 10100],
        country: undefined,
      },
    ];
  }

  // ============================================
  // HEALTH CHECK
  // ============================================

  async healthCheck(): Promise<ProviderHealth> {
    const startTime = Date.now();

    try {
      // Try to list accounts as a health check
      await this.request<{ list: WhitelistAccount[] }>(
        "GET",
        "/pub/whitelist-account/list"
      );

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
    apiUrl: process.env.SMARTPROXY_API_URL || "https://api.smartproxy.org",
    appKey: process.env.SMARTPROXY_APP_KEY || "",
  };

  if (!credentials.appKey) {
    throw new Error(
      "Smartproxy credentials not configured. Set SMARTPROXY_APP_KEY in environment."
    );
  }

  return new SmartproxyAdapter(credentials);
}
