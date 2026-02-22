import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

interface AccountRequest {
  service: string;
  url: string;
  email: string;
  fields: Record<string, string>;
  notes: string;
}

test('Create account from request', async ({ page }) => {
  // Lire la requête de compte
  const requestPath = path.join(__dirname, 'account-request.json');

  if (!fs.existsSync(requestPath)) {
    throw new Error('account-request.json not found. Claude must generate it first.');
  }

  const request: AccountRequest = JSON.parse(fs.readFileSync(requestPath, 'utf-8'));

  console.log(`\n🚀 Creating account for: ${request.service}`);
  console.log(`📧 Email: ${request.email}`);
  console.log(`🔗 URL: ${request.url}`);
  console.log(`\n📝 Notes: ${request.notes}\n`);

  // Naviguer vers l'URL
  await page.goto(request.url);

  // Attendre que la page charge
  await page.waitForLoadState('networkidle');

  // Remplir les champs connus
  for (const [selector, value] of Object.entries(request.fields)) {
    try {
      // Essayer différents sélecteurs
      const element = await page.locator(selector).first();
      if (await element.isVisible()) {
        await element.fill(value);
        console.log(`✅ Filled: ${selector}`);
      }
    } catch (e) {
      console.log(`⚠️ Could not fill: ${selector}`);
    }
  }

  // Message pour l'utilisateur
  console.log('\n' + '='.repeat(50));
  console.log('👤 INTERVENTION MANUELLE REQUISE');
  console.log('='.repeat(50));
  console.log('\n1. Résous le CAPTCHA si présent');
  console.log('2. Vérifie/complète les champs');
  console.log('3. Clique sur le bouton de soumission');
  console.log('4. Attends la confirmation');
  console.log('\nLe script attend... (timeout: 5 minutes)');
  console.log('='.repeat(50) + '\n');

  // Attendre que l'utilisateur termine (5 minutes max)
  // On attend un changement d'URL qui indique succès
  const startUrl = page.url();

  await page.waitForFunction(
    (start) => window.location.href !== start,
    startUrl,
    { timeout: 300000 }
  );

  // Capturer l'état final
  const finalUrl = page.url();
  console.log(`\n✅ Compte créé! URL finale: ${finalUrl}`);

  // Sauvegarder le résultat
  const output = {
    service: request.service,
    email: request.email,
    createdAt: new Date().toISOString(),
    finalUrl,
    success: true,
  };

  fs.writeFileSync(
    path.join(__dirname, 'credentials-output.json'),
    JSON.stringify(output, null, 2)
  );

  console.log('\n📁 Résultat sauvegardé dans credentials-output.json');
  console.log('💡 Ajoute les credentials à Bitwarden maintenant!\n');
});
