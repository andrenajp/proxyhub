/**
 * Proxy Providers
 *
 * This module exports all provider adapters and a factory
 * to get the appropriate provider based on configuration.
 */

export * from "./types";
export { SmartproxyAdapter, createSmartproxyAdapter } from "./smartproxy";
// export { PrivateProxyAdapter, createPrivateProxyAdapter } from "./privateproxy"; // TODO

import type { IProxyProvider } from "./types";
import { createSmartproxyAdapter } from "./smartproxy";

export type ProviderName = "smartproxy" | "privateproxy";

/**
 * Get a provider adapter by name
 */
export function getProvider(name: ProviderName): IProxyProvider {
  switch (name) {
    case "smartproxy":
      return createSmartproxyAdapter();
    // case "privateproxy":
    //   return createPrivateProxyAdapter();
    default:
      throw new Error(`Unknown provider: ${name}`);
  }
}

/**
 * Get all configured providers
 */
export function getAllProviders(): Map<ProviderName, IProxyProvider> {
  const providers = new Map<ProviderName, IProxyProvider>();

  // Try to initialize each provider, skip if not configured
  try {
    providers.set("smartproxy", createSmartproxyAdapter());
  } catch {
    console.warn("Smartproxy not configured, skipping");
  }

  // try {
  //   providers.set("privateproxy", createPrivateProxyAdapter());
  // } catch {
  //   console.warn("PrivateProxy not configured, skipping");
  // }

  return providers;
}

/**
 * Health check all providers
 */
export async function checkAllProvidersHealth(): Promise<
  Map<ProviderName, { status: string; latencyMs?: number; message?: string }>
> {
  const providers = getAllProviders();
  const results = new Map<
    ProviderName,
    { status: string; latencyMs?: number; message?: string }
  >();

  for (const [name, provider] of providers) {
    try {
      const health = await provider.healthCheck();
      results.set(name, {
        status: health.status,
        latencyMs: health.latencyMs,
        message: health.message,
      });
    } catch (error) {
      results.set(name, {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return results;
}
