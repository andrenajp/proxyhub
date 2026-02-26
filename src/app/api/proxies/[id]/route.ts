/**
 * Single Proxy API
 *
 * GET /api/proxies/[id] - Get proxy details
 * PATCH /api/proxies/[id] - Update proxy (regenerate password, etc.)
 * DELETE /api/proxies/[id] - Delete proxy
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, errorResponse } from "@/lib/api-utils";
import { getProvider } from "@/lib/providers";
import { encrypt, decrypt, isEncryptionEnabled } from "@/lib/encryption";

// Helper to serialize BigInt values to strings
function serializeBigInt<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj, (_, value) =>
    typeof value === "bigint" ? value.toString() : value
  ));
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const proxy = await db.proxy.findFirst({
      where: {
        id,
        userId: user!.id,
      },
      include: {
        provider: true,
        subscription: {
          include: { product: true },
        },
      },
    });

    if (!proxy) {
      return errorResponse("Proxy not found", 404);
    }

    // Decrypt password for display
    const decryptedProxy = {
      ...proxy,
      password: proxy.password ? decrypt(proxy.password) : null,
    };

    return NextResponse.json(serializeBigInt(decryptedProxy));
  } catch (err) {
    console.error("Error fetching proxy:", err);
    return errorResponse("Failed to fetch proxy", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const { action } = await request.json();

    const proxy = await db.proxy.findFirst({
      where: {
        id,
        userId: user!.id,
      },
      include: {
        provider: true,
      },
    });

    if (!proxy) {
      return errorResponse("Proxy not found", 404);
    }

    // Handle special actions
    if (action === "regenerate-password") {
      const newPassword = Math.random().toString(36).slice(-12);

      // Update on provider
      if (proxy.provider.name === "Smartproxy" && proxy.username) {
        const provider = getProvider("smartproxy");
        await provider.updateSubUser(proxy.username, { password: newPassword });
      }

      // Encrypt new password before storing
      const encryptedPassword = isEncryptionEnabled() ? encrypt(newPassword) : newPassword;

      // Update in database
      const updated = await db.proxy.update({
        where: { id },
        data: { password: encryptedPassword },
      });

      // Return decrypted password for immediate use
      return NextResponse.json(serializeBigInt({
        ...updated,
        password: newPassword,
      }));
    }

    return errorResponse("Invalid action", 400);
  } catch (err) {
    console.error("Error updating proxy:", err);
    return errorResponse("Failed to update proxy", 500);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const proxy = await db.proxy.findFirst({
      where: {
        id,
        userId: user!.id,
      },
      include: {
        provider: true,
      },
    });

    if (!proxy) {
      return errorResponse("Proxy not found", 404);
    }

    // Delete from provider
    if (proxy.provider.name === "Smartproxy" && proxy.username) {
      const provider = getProvider("smartproxy");
      await provider.deleteSubUser(proxy.username);
    }

    // Delete from database
    await db.proxy.delete({ where: { id } });

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("Error deleting proxy:", err);
    return errorResponse("Failed to delete proxy", 500);
  }
}
