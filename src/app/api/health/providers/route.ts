import { NextResponse } from "next/server";
import { checkAllProvidersHealth } from "@/lib/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const healthResults = await checkAllProvidersHealth();

    const results: Record<string, unknown> = {};
    let allHealthy = true;

    for (const [name, health] of healthResults) {
      results[name] = health;
      if (health.status !== "healthy") {
        allHealthy = false;
      }
    }

    return NextResponse.json(
      {
        status: allHealthy ? "healthy" : "degraded",
        providers: results,
        checkedAt: new Date().toISOString(),
      },
      { status: allHealthy ? 200 : 503 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
        checkedAt: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
