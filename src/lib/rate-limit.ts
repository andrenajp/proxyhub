/**
 * Rate Limiting Utility
 *
 * Uses Upstash Redis for distributed rate limiting.
 * Falls back to in-memory rate limiting for development.
 */

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

// =====================================================
// CONFIGURATION
// =====================================================

// Rate limit configurations for different endpoints
export const RATE_LIMITS = {
  // Auth endpoints - strict limits to prevent brute force
  auth: {
    requests: 5,
    window: "1 m" as const, // 5 requests per minute
  },
  // Contact form - prevent spam
  contact: {
    requests: 3,
    window: "1 m" as const, // 3 requests per minute
  },
  // Checkout - prevent abuse
  checkout: {
    requests: 10,
    window: "1 m" as const, // 10 requests per minute
  },
  // Webhooks - higher limit for legitimate traffic
  webhook: {
    requests: 100,
    window: "1 m" as const, // 100 requests per minute
  },
  // API endpoints - general limit
  api: {
    requests: 60,
    window: "1 m" as const, // 60 requests per minute
  },
} as const;

// =====================================================
// RATE LIMITERS
// =====================================================

let redis: Redis | null = null;
let rateLimiters: Map<string, Ratelimit> = new Map();

/**
 * Initialize Redis client (lazy)
 */
function getRedis(): Redis | null {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    console.warn("[RateLimit] UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN not configured");
    return null;
  }

  redis = new Redis({ url, token });
  return redis;
}

/**
 * Get or create a rate limiter for a specific type
 */
function getRateLimiter(type: keyof typeof RATE_LIMITS): Ratelimit | null {
  const redisClient = getRedis();
  if (!redisClient) return null;

  if (rateLimiters.has(type)) {
    return rateLimiters.get(type)!;
  }

  const config = RATE_LIMITS[type];
  const limiter = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(config.requests, config.window),
    analytics: true,
    prefix: `proxyhub:ratelimit:${type}`,
  });

  rateLimiters.set(type, limiter);
  return limiter;
}

// =====================================================
// IN-MEMORY FALLBACK (for development without Redis)
// =====================================================

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const inMemoryStore = new Map<string, RateLimitEntry>();

function inMemoryRateLimit(
  identifier: string,
  type: keyof typeof RATE_LIMITS
): { success: boolean; remaining: number; reset: number } {
  const config = RATE_LIMITS[type];
  const now = Date.now();
  const windowMs = parseWindow(config.window);
  const key = `${type}:${identifier}`;

  let entry = inMemoryStore.get(key);

  // Clean up or create new entry
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + windowMs };
    inMemoryStore.set(key, entry);
  }

  entry.count++;

  const success = entry.count <= config.requests;
  const remaining = Math.max(0, config.requests - entry.count);

  return { success, remaining, reset: entry.resetAt };
}

function parseWindow(window: string): number {
  const match = window.match(/^(\d+)\s*(s|m|h|d)$/);
  if (!match) return 60000; // Default 1 minute

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    case "d": return value * 24 * 60 * 60 * 1000;
    default: return 60000;
  }
}

// =====================================================
// MAIN RATE LIMIT FUNCTION
// =====================================================

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
  limit: number;
}

/**
 * Check rate limit for a given identifier and type
 *
 * @param identifier - Unique identifier (usually IP address or user ID)
 * @param type - Type of rate limit to apply
 * @returns Rate limit result with success status
 */
export async function checkRateLimit(
  identifier: string,
  type: keyof typeof RATE_LIMITS = "api"
): Promise<RateLimitResult> {
  const config = RATE_LIMITS[type];

  // Try Redis first
  const limiter = getRateLimiter(type);
  if (limiter) {
    try {
      const result = await limiter.limit(identifier);
      return {
        success: result.success,
        remaining: result.remaining,
        reset: result.reset,
        limit: config.requests,
      };
    } catch (error) {
      console.error("[RateLimit] Redis error, falling back to in-memory:", error);
    }
  }

  // Fallback to in-memory
  const result = inMemoryRateLimit(identifier, type);
  return {
    ...result,
    limit: config.requests,
  };
}

/**
 * Get client IP from request headers
 */
export function getClientIp(request: Request): string {
  // Check common headers in order of preference
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwardedFor.split(",")[0].trim();
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  // Vercel-specific header
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    return vercelIp.split(",")[0].trim();
  }

  // Fallback for local development
  return "127.0.0.1";
}

/**
 * Rate limit middleware helper - returns error response if rate limited
 */
export async function withRateLimit(
  request: Request,
  type: keyof typeof RATE_LIMITS = "api"
): Promise<NextResponse | null> {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, type);

  if (!result.success) {
    console.warn(`[RateLimit] Rate limited IP: ${ip} for type: ${type}`);

    return NextResponse.json(
      {
        error: "Too many requests",
        message: "Please wait before making more requests",
        retryAfter: Math.ceil((result.reset - Date.now()) / 1000),
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": String(result.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(result.reset),
          "Retry-After": String(Math.ceil((result.reset - Date.now()) / 1000)),
        },
      }
    );
  }

  return null; // Not rate limited, continue
}

// =====================================================
// CLEANUP (for in-memory store)
// =====================================================

// Periodically clean up expired entries (every 5 minutes)
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of inMemoryStore.entries()) {
      if (entry.resetAt < now) {
        inMemoryStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}
