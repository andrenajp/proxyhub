// Provider Types for Proxy Providers

export interface ProviderCredentials {
  apiUrl: string;
  [key: string]: string;
}

export interface SmartproxyCredentials extends ProviderCredentials {
  username: string;
  password: string;
}

export interface PrivateProxyCredentials extends ProviderCredentials {
  apiKey: string;
  resellerId: string;
}

// Proxy creation request
export interface CreateProxyRequest {
  type: "residential" | "datacenter" | "mobile" | "isp";
  country?: string; // ISO 3166-1 alpha-2
  city?: string;
  quantity?: number;
  sessionDuration?: number; // minutes
  protocol?: "http" | "https" | "socks5";
}

// Proxy details returned by provider
export interface ProxyDetails {
  externalId: string;
  host: string;
  port: number;
  username?: string;
  password?: string;
  protocol: "http" | "https" | "socks5";
  country?: string;
  city?: string;
  expiresAt?: Date;
}

// Provider subscription/account info
export interface ProviderSubscription {
  trafficLimit: number; // bytes
  trafficUsed: number; // bytes
  usersLimit: number;
  validFrom: Date;
  validTo: Date;
  serviceType: string;
}

// Provider endpoint info
export interface ProviderEndpoint {
  type: string;
  hostname: string;
  ports: number[];
  country?: string;
}

// Provider health status
export interface ProviderHealth {
  status: "healthy" | "degraded" | "down";
  latencyMs?: number;
  lastChecked: Date;
  message?: string;
}

// Sub-user creation options
export interface CreateSubUserOptions {
  username: string;
  password: string;
  trafficLimitGB?: number;
  productType?: string;
  remark?: string;
}

// Provider interface - all providers must implement this
export interface IProxyProvider {
  name: string;

  // Authentication
  authenticate(): Promise<void>;
  isAuthenticated(): boolean;

  // Proxy Management
  createSubUser(options: CreateSubUserOptions): Promise<string>;
  deleteSubUser(subUserId: string): Promise<void>;
  updateSubUser(subUserId: string, updates: { trafficLimit?: number; password?: string }): Promise<void>;
  getSubUserTraffic(username: string): Promise<{ used: number; limit: number }>;
  listSubUsers(): Promise<Array<{ id: string; username: string; trafficUsed: number }>>;

  // IP Whitelisting
  addWhitelistedIP(ip: string): Promise<string>;
  removeWhitelistedIP(id: string): Promise<void>;
  listWhitelistedIPs(): Promise<Array<{ id: string; ip: string }>>;

  // Account Info
  getSubscription(): Promise<ProviderSubscription>;
  getEndpoints(type?: string): Promise<ProviderEndpoint[]>;

  // Health Check
  healthCheck(): Promise<ProviderHealth>;
}
