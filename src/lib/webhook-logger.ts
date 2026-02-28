/**
 * Webhook Logger
 *
 * Logs webhook events for auditing and troubleshooting.
 * Sends alerts to admin on repeated failures.
 */

import { db } from "@/lib/db";
import { WebhookStatus } from "@prisma/client";

const MAX_PAYLOAD_LENGTH = 10000; // Truncate large payloads
const ALERT_THRESHOLD = 5; // Alert after 5 failures in 5 minutes
const ALERT_WINDOW_MINUTES = 5;

export interface WebhookLogInput {
  source: string;
  eventType: string;
  eventId?: string;
  ip?: string;
  userAgent?: string;
  payload?: unknown;
  userId?: string;
  subscriptionId?: string;
}

/**
 * Create a webhook log entry
 */
export async function logWebhook(input: WebhookLogInput): Promise<string> {
  try {
    // Truncate payload if too large
    let payloadStr: string | null = null;
    if (input.payload) {
      const json = JSON.stringify(input.payload);
      payloadStr = json.length > MAX_PAYLOAD_LENGTH
        ? json.slice(0, MAX_PAYLOAD_LENGTH) + "...[truncated]"
        : json;
    }

    const log = await db.webhookLog.create({
      data: {
        source: input.source,
        eventType: input.eventType,
        eventId: input.eventId,
        status: "RECEIVED",
        ip: input.ip,
        userAgent: input.userAgent,
        payload: payloadStr,
        userId: input.userId,
        subscriptionId: input.subscriptionId,
      },
    });

    return log.id;
  } catch (error) {
    console.error("[WebhookLogger] Failed to create log:", error);
    return "";
  }
}

/**
 * Update webhook log status to processing
 */
export async function markProcessing(logId: string): Promise<void> {
  if (!logId) return;

  try {
    await db.webhookLog.update({
      where: { id: logId },
      data: { status: "PROCESSING" },
    });
  } catch (error) {
    console.error("[WebhookLogger] Failed to mark processing:", error);
  }
}

/**
 * Mark webhook as succeeded
 */
export async function markSucceeded(
  logId: string,
  updates?: { userId?: string; subscriptionId?: string }
): Promise<void> {
  if (!logId) return;

  try {
    await db.webhookLog.update({
      where: { id: logId },
      data: {
        status: "SUCCEEDED",
        processedAt: new Date(),
        ...updates,
      },
    });
  } catch (error) {
    console.error("[WebhookLogger] Failed to mark succeeded:", error);
  }
}

/**
 * Mark webhook as failed and check for alert threshold
 */
export async function markFailed(
  logId: string,
  error: string | Error
): Promise<void> {
  const errorMessage = error instanceof Error ? error.message : error;

  if (logId) {
    try {
      await db.webhookLog.update({
        where: { id: logId },
        data: {
          status: "FAILED",
          error: errorMessage.slice(0, 5000), // Truncate error
          processedAt: new Date(),
        },
      });
    } catch (err) {
      console.error("[WebhookLogger] Failed to mark failed:", err);
    }
  }

  // Check if we should send an alert
  await checkAndSendAlert("stripe", errorMessage);
}

/**
 * Mark webhook as skipped (e.g., duplicate event)
 */
export async function markSkipped(logId: string, reason: string): Promise<void> {
  if (!logId) return;

  try {
    await db.webhookLog.update({
      where: { id: logId },
      data: {
        status: "SKIPPED",
        error: reason,
        processedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("[WebhookLogger] Failed to mark skipped:", error);
  }
}

/**
 * Check recent failures and send alert if threshold exceeded
 */
async function checkAndSendAlert(source: string, latestError: string): Promise<void> {
  try {
    const windowStart = new Date(Date.now() - ALERT_WINDOW_MINUTES * 60 * 1000);

    const recentFailures = await db.webhookLog.count({
      where: {
        source,
        status: "FAILED",
        createdAt: { gte: windowStart },
      },
    });

    if (recentFailures >= ALERT_THRESHOLD) {
      console.error(
        `[WebhookLogger] ALERT: ${recentFailures} webhook failures in the last ${ALERT_WINDOW_MINUTES} minutes!`
      );

      // Send alert via Discord webhook or email
      await sendAdminAlert({
        title: `Webhook Alert: ${recentFailures} failures`,
        message: `${recentFailures} webhook failures from ${source} in the last ${ALERT_WINDOW_MINUTES} minutes.\n\nLatest error: ${latestError}`,
        severity: "error",
      });
    }
  } catch (error) {
    console.error("[WebhookLogger] Failed to check alert threshold:", error);
  }
}

/**
 * Send alert to admin via Discord webhook
 */
async function sendAdminAlert(alert: {
  title: string;
  message: string;
  severity: "info" | "warning" | "error";
}): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn("[WebhookLogger] DISCORD_WEBHOOK_URL not configured, skipping alert");
    return;
  }

  const colors: Record<string, number> = {
    info: 0x3498db, // Blue
    warning: 0xf39c12, // Orange
    error: 0xe74c3c, // Red
  };

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [
          {
            title: `🚨 ${alert.title}`,
            description: alert.message,
            color: colors[alert.severity],
            timestamp: new Date().toISOString(),
            footer: {
              text: "ProxyHub Webhook Monitor",
            },
          },
        ],
      }),
    });

    console.log("[WebhookLogger] Alert sent to Discord");
  } catch (error) {
    console.error("[WebhookLogger] Failed to send Discord alert:", error);
  }
}

/**
 * Get webhook statistics for monitoring
 */
export async function getWebhookStats(
  source?: string,
  hours: number = 24
): Promise<{
  total: number;
  succeeded: number;
  failed: number;
  skipped: number;
  avgProcessingTime: number | null;
}> {
  const windowStart = new Date(Date.now() - hours * 60 * 60 * 1000);

  const where = {
    createdAt: { gte: windowStart },
    ...(source ? { source } : {}),
  };

  const [total, succeeded, failed, skipped] = await Promise.all([
    db.webhookLog.count({ where }),
    db.webhookLog.count({ where: { ...where, status: "SUCCEEDED" } }),
    db.webhookLog.count({ where: { ...where, status: "FAILED" } }),
    db.webhookLog.count({ where: { ...where, status: "SKIPPED" } }),
  ]);

  // Calculate average processing time for succeeded webhooks
  const processedLogs = await db.webhookLog.findMany({
    where: {
      ...where,
      status: "SUCCEEDED",
      processedAt: { not: null },
    },
    select: {
      createdAt: true,
      processedAt: true,
    },
    take: 100,
  });

  let avgProcessingTime: number | null = null;
  if (processedLogs.length > 0) {
    const totalMs = processedLogs.reduce((sum, log) => {
      if (log.processedAt) {
        return sum + (log.processedAt.getTime() - log.createdAt.getTime());
      }
      return sum;
    }, 0);
    avgProcessingTime = totalMs / processedLogs.length;
  }

  return {
    total,
    succeeded,
    failed,
    skipped,
    avgProcessingTime,
  };
}
