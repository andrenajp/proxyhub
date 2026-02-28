/**
 * Contact Form API
 * POST /api/contact - Submit a contact message
 * GET /api/contact - List all messages (admin only)
 * PATCH /api/contact - Update message status (admin only)
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, errorResponse } from "@/lib/api-utils";
import { z } from "zod";
import {
  sendEmail,
  contactConfirmationEmail,
  contactAdminAlertEmail,
} from "@/lib/email";
import { withRateLimit } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// POST - Submit contact message (public)
export async function POST(request: Request) {
  // Rate limit: 3 requests per minute per IP (prevent spam)
  const rateLimitResponse = await withRateLimit(request, "contact");
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body = await request.json();

    // Validate input
    const result = contactSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.errors[0].message, 400);
    }

    const { name, email, subject, message } = result.data;

    // Save to database
    const contactMessage = await db.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        status: "NEW",
      },
    });

    // Send confirmation email to user
    const userEmailContent = contactConfirmationEmail(name, subject);
    await sendEmail({
      to: email,
      subject: userEmailContent.subject,
      html: userEmailContent.html,
    });

    // Send notification email to admin
    const adminEmailContent = contactAdminAlertEmail(name, email, subject, message);
    await sendEmail({
      to: adminEmailContent.to,
      subject: adminEmailContent.subject,
      html: adminEmailContent.html,
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully. We'll get back to you soon!",
      id: contactMessage.id,
    });
  } catch (err) {
    console.error("Contact form error:", err);
    return errorResponse("Failed to send message. Please try again.", 500);
  }
}

// GET - List all messages (admin only)
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const messages = await db.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    return errorResponse("Failed to fetch messages", 500);
  }
}

// PATCH - Update message status (admin only)
export async function PATCH(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id, status } = await request.json();

    const message = await db.contactMessage.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(message);
  } catch (err) {
    console.error("Error updating message:", err);
    return errorResponse("Failed to update message", 500);
  }
}
