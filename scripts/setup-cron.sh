#!/bin/bash

# Setup Cron Jobs for Auto-Continue and Auto-Checkpoint
# Execute this script once to configure the cron jobs

set -e

PROJECT_DIR="/Users/andrena/Documents/proxyProject"

echo "Setting up cron jobs for Claude auto-continue..."

# Créer le fichier cron temporaire
CRON_FILE=$(mktemp)

# Récupérer les crons existants (si any)
crontab -l > "$CRON_FILE" 2>/dev/null || true

# Vérifier si nos jobs existent déjà
if grep -q "auto-continue.sh" "$CRON_FILE"; then
  echo "Cron jobs already exist. Removing old ones..."
  grep -v "auto-continue.sh\|auto-checkpoint.sh" "$CRON_FILE" > "${CRON_FILE}.new" || true
  mv "${CRON_FILE}.new" "$CRON_FILE"
fi

# Ajouter les nouveaux jobs
cat >> "$CRON_FILE" << EOF

# === Claude Auto-Continue Jobs ===
# Vérifie toutes les heures s'il y a du travail et si l'usage permet de continuer
0 * * * * cd $PROJECT_DIR && ./scripts/auto-continue.sh >> .claude/sessions/cron.log 2>&1

# Vérifie le checkpoint toutes les 15 minutes pendant une session active
*/15 * * * * cd $PROJECT_DIR && ./scripts/auto-checkpoint.sh >> .claude/sessions/cron.log 2>&1
# === End Claude Jobs ===
EOF

# Installer les nouveaux crons
crontab "$CRON_FILE"

# Nettoyer
rm "$CRON_FILE"

echo "✅ Cron jobs installed!"
echo ""
echo "Jobs configurés:"
echo "  - Auto-continue: toutes les heures"
echo "  - Auto-checkpoint: toutes les 15 minutes"
echo ""
echo "Pour voir les crons: crontab -l"
echo "Pour supprimer: crontab -r"
