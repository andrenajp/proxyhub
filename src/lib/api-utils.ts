/**
 * API Utilities
 */

import { NextResponse } from "next/server";
import { auth } from "./auth";
import { db } from "./db";

export type ApiError = {
  error: string;
  details?: unknown;
};

export function errorResponse(message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Get the authenticated user from session
 * Returns null if not authenticated
 */
export async function getAuthUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

/**
 * Require authentication - returns error response if not authenticated
 */
export async function requireAuth() {
  const user = await getAuthUser();

  if (!user) {
    return { user: null, error: errorResponse("Unauthorized", 401) };
  }

  return { user, error: null };
}

/**
 * Require admin role
 */
export async function requireAdmin() {
  const { user, error } = await requireAuth();

  if (error) return { user: null, error };

  if (user?.role !== "ADMIN") {
    return { user: null, error: errorResponse("Forbidden", 403) };
  }

  return { user, error: null };
}
