# Account Creator Assistant

Scripts Playwright pour assister la création de comptes.
Claude génère les instructions, toi tu résous les CAPTCHAs.

## Principe

1. Claude génère un fichier `account-request.json` avec les infos du compte à créer
2. Tu lances le script Playwright
3. Le script pré-remplit le formulaire
4. Tu résous le CAPTCHA manuellement
5. Le script capture les credentials et les stocke dans Bitwarden

## Usage

```bash
# Installer les dépendances
cd scripts/account-creator
pnpm install

# Lancer pour un service spécifique
pnpm create:stripe
pnpm create:vercel
pnpm create:railway
```

## Fichiers

- `account-request.json` - Généré par Claude avec les infos
- `templates/` - Templates par service
- `credentials-output.json` - Résultat (temporaire, supprimé après Bitwarden)

## Sécurité

- Les credentials ne sont JAMAIS loggés
- Stockage immédiat dans Bitwarden
- Fichiers temporaires supprimés après usage
