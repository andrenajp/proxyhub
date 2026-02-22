#!/bin/bash

# Auto-Checkpoint based on Usage Percentage
# Crée des checkpoints automatiquement selon l'usage des tokens

set -e

PROJECT_DIR="/Users/andrena/Documents/proxyProject"
cd "$PROJECT_DIR"

# Configuration des seuils
CHECKPOINT_THRESHOLDS=(30 50 70 85 95)  # Pourcentages où créer un checkpoint

# Charger les variables
if [ -f ".env.local" ]; then
  export $(grep -E "^DISCORD_WEBHOOK_URL" .env.local 2>/dev/null | xargs)
fi

# Fonctions
get_usage_percentage() {
  if [ -f "/tmp/claude_usage_percentage" ]; then
    cat /tmp/claude_usage_percentage
  else
    echo "0"
  fi
}

get_last_checkpoint_usage() {
  if [ -f ".claude/sessions/last_checkpoint_usage" ]; then
    cat .claude/sessions/last_checkpoint_usage
  else
    echo "0"
  fi
}

should_checkpoint() {
  local CURRENT_USAGE=$1
  local LAST_USAGE=$(get_last_checkpoint_usage)

  for THRESHOLD in "${CHECKPOINT_THRESHOLDS[@]}"; do
    # Si on a dépassé un seuil depuis le dernier checkpoint
    if [ "$CURRENT_USAGE" -ge "$THRESHOLD" ] && [ "$LAST_USAGE" -lt "$THRESHOLD" ]; then
      echo "$THRESHOLD"
      return 0
    fi
  done

  echo "0"
  return 1
}

create_checkpoint() {
  local USAGE=$1
  local TIMESTAMP=$(date +%Y%m%d_%H%M%S)
  local CHECKPOINT_FILE=".claude/sessions/checkpoint_${TIMESTAMP}_usage${USAGE}.md"

  mkdir -p .claude/sessions

  cat > "$CHECKPOINT_FILE" << EOF
# Checkpoint Automatique - Usage ${USAGE}%

**Date:** $(date)
**Usage tokens:** ${USAGE}%
**Trigger:** Seuil automatique

## État Git
\`\`\`
$(git status -s 2>/dev/null || echo "Not a git repo")
\`\`\`

## Tâches en cours
$(grep "^\- \[>\]" .claude/BACKLOG.md 2>/dev/null || echo "Aucune")

## Derniers commits
\`\`\`
$(git log --oneline -5 2>/dev/null || echo "N/A")
\`\`\`

## Fichiers modifiés récemment
\`\`\`
$(find . -name "*.ts" -o -name "*.tsx" -o -name "*.md" -mmin -30 2>/dev/null | grep -v node_modules | head -10)
\`\`\`

## Pour reprendre
\`\`\`
cd $PROJECT_DIR
claude
# Puis dis: "Continue depuis le checkpoint $CHECKPOINT_FILE"
\`\`\`

## Notes de session
<!-- Ajoutées automatiquement si disponibles -->
EOF

  # Sauvegarder l'usage du dernier checkpoint
  echo "$USAGE" > .claude/sessions/last_checkpoint_usage

  echo "$CHECKPOINT_FILE"
}

notify_checkpoint() {
  local USAGE=$1
  local CHECKPOINT_FILE=$2

  if [ -n "$DISCORD_WEBHOOK_URL" ]; then
    ./scripts/notify.sh "📸 **Checkpoint automatique créé**\n\n📊 Usage: ${USAGE}%\n📁 Fichier: \`${CHECKPOINT_FILE}\`\n\n_Sauvegarde préventive de l'état du projet_" "info"
  fi
}

# Main
main() {
  CURRENT_USAGE=$(get_usage_percentage)

  THRESHOLD_HIT=$(should_checkpoint "$CURRENT_USAGE")

  if [ "$THRESHOLD_HIT" != "0" ]; then
    echo "Threshold ${THRESHOLD_HIT}% hit at usage ${CURRENT_USAGE}%"
    CHECKPOINT_FILE=$(create_checkpoint "$CURRENT_USAGE")
    echo "Checkpoint created: $CHECKPOINT_FILE"
    notify_checkpoint "$CURRENT_USAGE" "$CHECKPOINT_FILE"
  else
    echo "No checkpoint needed (usage: ${CURRENT_USAGE}%)"
  fi
}

main "$@"
