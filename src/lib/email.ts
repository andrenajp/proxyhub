/**
 * Email Service - ProxyHub
 * Uses Resend for transactional emails
 */

import { Resend } from "resend";

// =====================================================
// SECURITY: HTML Escape function to prevent XSS
// =====================================================

/**
 * Escape HTML special characters to prevent XSS attacks
 * Must be used on ALL user-provided content in email templates
 */
function escapeHtml(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Lazy initialization to avoid build errors when API key is not set
let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) {
    return null;
  }
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

const FROM_EMAIL = process.env.EMAIL_FROM || "ProxyHub <noreply@proxyhub.io>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@proxyhub.io";
const APP_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  const resend = getResendClient();

  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping email send");
    console.log("[Email] Would send to:", to, "Subject:", subject);
    return { success: false, error: "Email not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ""), // Strip HTML for plain text
    });

    console.log("[Email] Sent successfully to:", to);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error("[Email] Failed to send:", error);
    return { success: false, error };
  }
}

// =====================================================
// EMAIL TEMPLATES
// =====================================================

/**
 * Welcome email after registration
 */
export function welcomeEmail(name: string) {
  const subject = "Bienvenue sur ProxyHub!";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #1a1a1a; color: #DAFF00; padding: 30px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; }
    .content { padding: 30px; background: #f9f9f9; }
    .button { display: inline-block; padding: 14px 28px; background: #DAFF00; color: #1a1a1a; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ProxyHub</h1>
    </div>
    <div class="content">
      <h2>Bienvenue ${escapeHtml(name)}!</h2>
      <p>Votre compte ProxyHub a été créé avec succès.</p>
      <p>Vous pouvez maintenant:</p>
      <ul>
        <li>Explorer nos offres de proxies</li>
        <li>Souscrire à un abonnement</li>
        <li>Gérer vos proxies depuis le dashboard</li>
      </ul>
      <a href="${APP_URL}/dashboard" class="button">Accéder au Dashboard</a>
      <p>Des questions? Notre équipe est là pour vous aider.</p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Contact form confirmation to visitor
 */
export function contactConfirmationEmail(name: string, messageSubject: string) {
  const subject = "Nous avons bien reçu votre message - ProxyHub";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #1a1a1a; color: #DAFF00; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9f9f9; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ProxyHub</h1>
    </div>
    <div class="content">
      <h2>Message reçu!</h2>
      <p>Bonjour ${escapeHtml(name)},</p>
      <p>Nous avons bien reçu votre message concernant:</p>
      <blockquote style="border-left: 3px solid #DAFF00; padding-left: 15px; color: #666;">
        "${escapeHtml(messageSubject)}"
      </blockquote>
      <p>Notre équipe reviendra vers vous dans les <strong>24-48 heures</strong>.</p>
      <p>Merci de votre confiance!</p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Contact form notification to admin
 */
export function contactAdminAlertEmail(
  name: string,
  email: string,
  messageSubject: string,
  message: string
) {
  // Note: subject is also escaped to prevent header injection
  const subject = `[ProxyHub] Nouveau message de ${escapeHtml(name)}`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .alert { background: #DAFF00; padding: 15px; font-weight: bold; }
    .details { background: #f5f5f5; padding: 20px; margin: 20px 0; }
    .button { display: inline-block; padding: 12px 24px; background: #1a1a1a; color: #fff; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="alert">Nouveau message de contact</div>
    <div class="details">
      <p><strong>De:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
      <p><strong>Sujet:</strong> ${escapeHtml(messageSubject)}</p>
      <p><strong>Message:</strong></p>
      <p style="white-space: pre-wrap; background: #fff; padding: 15px; border: 1px solid #ddd;">${escapeHtml(message)}</p>
    </div>
    <a href="${APP_URL}/admin/messages" class="button">Voir dans l'admin</a>
  </div>
</body>
</html>`;
  return { subject, html, to: ADMIN_EMAIL };
}

/**
 * Subscription confirmed (after checkout)
 */
export function subscriptionConfirmedEmail(
  name: string,
  productName: string,
  totalPrice: number,
  billingCycle: string
) {
  const cycleLabels: Record<string, string> = {
    MONTHLY: "par mois",
    QUARTERLY: "par trimestre",
    SEMIANNUAL: "par semestre",
    YEARLY: "par an",
  };
  const subject = "Votre abonnement ProxyHub est actif!";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #1a1a1a; color: #DAFF00; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9f9f9; }
    .order-box { background: #fff; border: 2px solid #1a1a1a; padding: 20px; margin: 20px 0; }
    .price { font-size: 24px; font-weight: bold; color: #1a1a1a; }
    .button { display: inline-block; padding: 14px 28px; background: #DAFF00; color: #1a1a1a; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ProxyHub</h1>
    </div>
    <div class="content">
      <h2>Merci pour votre achat, ${escapeHtml(name)}!</h2>
      <p>Votre abonnement est maintenant actif. Vos proxies sont prêts à l'emploi.</p>

      <div class="order-box">
        <h3 style="margin-top: 0;">Récapitulatif</h3>
        <p><strong>Produit:</strong> ${escapeHtml(productName)}</p>
        <p><strong>Facturation:</strong> ${cycleLabels[billingCycle] || billingCycle}</p>
        <p class="price">${totalPrice.toFixed(2)} EUR</p>
      </div>

      <a href="${APP_URL}/proxies" class="button">Voir mes proxies</a>

      <p style="margin-top: 30px;">Vos credentials de connexion sont disponibles dans votre dashboard.</p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Payment failed - CRITICAL EMAIL
 */
export function paymentFailedEmail(name: string, amount: number) {
  const subject = "⚠️ Problème avec votre paiement ProxyHub";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #dc2626; color: #fff; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #fef2f2; }
    .alert-box { background: #fff; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0; }
    .button { display: inline-block; padding: 14px 28px; background: #1a1a1a; color: #fff; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Paiement échoué</h1>
    </div>
    <div class="content">
      <h2>Bonjour ${escapeHtml(name)},</h2>

      <div class="alert-box">
        <p><strong>Votre paiement de ${amount.toFixed(2)} EUR a échoué.</strong></p>
        <p>Votre service a été <strong>temporairement suspendu</strong>.</p>
      </div>

      <p>Causes possibles:</p>
      <ul>
        <li>Carte expirée</li>
        <li>Fonds insuffisants</li>
        <li>Carte bloquée par votre banque</li>
      </ul>

      <p><strong>Pour rétablir votre service:</strong></p>

      <a href="${APP_URL}/subscriptions" class="button">Mettre à jour ma carte</a>

      <p style="color: #666; font-size: 14px; margin-top: 30px;">
        Nous réessaierons automatiquement dans quelques jours. Si le problème persiste,
        votre abonnement sera annulé.
      </p>
    </div>
    <div class="footer">
      <p>Des questions? Contactez-nous sur ${APP_URL}/contact</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Service restored after successful payment retry
 */
export function serviceRestoredEmail(name: string) {
  const subject = "✅ Votre service ProxyHub est rétabli!";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #16a34a; color: #fff; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f0fdf4; }
    .success-box { background: #fff; border-left: 4px solid #16a34a; padding: 20px; margin: 20px 0; }
    .button { display: inline-block; padding: 14px 28px; background: #DAFF00; color: #1a1a1a; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Service Rétabli!</h1>
    </div>
    <div class="content">
      <h2>Bonne nouvelle, ${escapeHtml(name)}!</h2>

      <div class="success-box">
        <p>Votre paiement a été traité avec succès.</p>
        <p><strong>Vos proxies sont de nouveau actifs.</strong></p>
      </div>

      <a href="${APP_URL}/proxies" class="button">Accéder à mes proxies</a>

      <p>Merci de votre confiance!</p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Subscription cancelled
 */
export function subscriptionCancelledEmail(name: string, reason?: string) {
  const subject = "Votre abonnement ProxyHub a été annulé";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #1a1a1a; color: #fff; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9f9f9; }
    .info-box { background: #fff; border: 1px solid #ddd; padding: 20px; margin: 20px 0; }
    .button { display: inline-block; padding: 14px 28px; background: #DAFF00; color: #1a1a1a; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Abonnement Annulé</h1>
    </div>
    <div class="content">
      <h2>Bonjour ${escapeHtml(name)},</h2>

      <p>Votre abonnement ProxyHub a été annulé${reason ? ` (${escapeHtml(reason)})` : ""}.</p>

      <div class="info-box">
        <p><strong>Ce qui a été supprimé:</strong></p>
        <ul>
          <li>Tous vos proxies</li>
          <li>Vos credentials de connexion</li>
        </ul>
        <p><strong>Ce qui reste:</strong></p>
        <ul>
          <li>Votre compte utilisateur</li>
          <li>Votre historique de facturation</li>
        </ul>
      </div>

      <p>Vous pouvez vous réabonner à tout moment:</p>

      <a href="${APP_URL}/pricing" class="button">Voir les offres</a>

      <p style="color: #666; margin-top: 30px;">
        Nous sommes désolés de vous voir partir. N'hésitez pas à nous contacter
        si vous avez des questions ou des suggestions d'amélioration.
      </p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}

/**
 * Payment successful (renewal)
 */
export function renewalSuccessEmail(
  name: string,
  amount: number,
  nextDate: Date
) {
  const subject = "Renouvellement réussi - ProxyHub";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { background: #1a1a1a; color: #DAFF00; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9f9f9; }
    .receipt { background: #fff; border: 1px solid #ddd; padding: 20px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ProxyHub</h1>
    </div>
    <div class="content">
      <h2>Renouvellement confirmé!</h2>
      <p>Bonjour ${escapeHtml(name)},</p>
      <p>Votre abonnement a été renouvelé avec succès.</p>

      <div class="receipt">
        <p><strong>Montant débité:</strong> ${amount.toFixed(2)} EUR</p>
        <p><strong>Prochain renouvellement:</strong> ${nextDate.toLocaleDateString("fr-FR")}</p>
      </div>

      <p>Vos proxies restent actifs sans interruption.</p>
    </div>
    <div class="footer">
      <p>ProxyHub - Proxies professionnels pour tous vos besoins</p>
    </div>
  </div>
</body>
</html>`;
  return { subject, html };
}
