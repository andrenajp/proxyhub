#!/bin/bash

# Auto-Continue Script for Claude
# Vérifie l'usage et relance Claude ou notifie sur Discord

set -e

PROJECT_DIR="/Users/andrena/Documents/proxyProject"
cd "$PROJECT_DIR"

# Charger les variables d'environnement
if [ -f ".env.local" ]; then
  export $(grep -E "^(DISCORD_WEBHOOK_URL|ANTHROPIC_API_KEY)" .env.local 2>/dev/null | xargs)
fi

# Fonctions
log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> .claude/sessions/auto-continue.log
}

notify_discord() {
  local MESSAGE="$1"
  local TYPE="${2:-info}"

  if [ -n "$DISCORD_WEBHOOK_URL" ]; then
    ./scripts/notify.sh "$MESSAGE" "$TYPE"
  fi
}

check_pending_tasks() {
  # Vérifie s'il y a des tâches en cours [>] ou à faire [ ]
  PENDING=$(grep -c "^\- \[>\]" .claude/BACKLOG.md 2>/dev/null || echo "0")
  TODO=$(grep -c "^\- \[ \]" .claude/BACKLOG.md 2>/dev/null || echo "0")

  echo "$((PENDING + TODO))"
}

get_usage_percentage() {
  # Essayer de récupérer l'usage
  # Méthode 1: Via le script check-usage.sh
  if [ -f "./scripts/check-usage.sh" ]; then
    ./scripts/check-usage.sh > /dev/null 2>&1
    if [ -f "/tmp/claude_usage_percentage" ]; then
      cat /tmp/claude_usage_percentage
      return
    fi
  fi

  # Méthode 2: Estimation basée sur l'activité récente
  # Compter les lignes ajoutées au log dans la dernière heure
  if [ -f ".claude/sessions/activity.log" ]; then
    RECENT_LINES=$(find .claude/sessions/activity.log -mmin -60 -exec wc -l {} \; 2>/dev/null | awk '{print $1}')
    if [ -n "$RECENT_LINES" ] && [ "$RECENT_LINES" -gt 0 ]; then
      # Estimation grossière: 50 lignes de log = ~50% usage
      ESTIMATE=$((RECENT_LINES * 2))
      [ "$ESTIMATE" -gt 100 ] && ESTIMATE=100
      echo "$ESTIMATE"
      return
    fi
  fi

  # Méthode 3: Défaut - supposer usage bas si pas d'info
  echo "0"
}

launch_claude() {
  local PROMPT="$1"

  log "Launching Claude with prompt: $PROMPT"

  # Lancer Claude en mode non-interactif
  # Note: Adapter selon la version de Claude Code
  if command -v claude &> /dev/null; then
    claude --print "$PROMPT" &
    CLAUDE_PID=$!
    echo "$CLAUDE_PID" > /tmp/claude_auto_pid
    log "Claude started with PID: $CLAUDE_PID"
    return 0
  else
    log "ERROR: Claude command not found"
    return 1
  fi
}

# Main Logic
main() {
  log "=== Auto-Continue Check ==="

  # 1. Vérifier s'il y a du travail en attente
  PENDING_TASKS=$(check_pending_tasks)
  log "Pending tasks: $PENDING_TASKS"

  if [ "$PENDING_TASKS" -eq 0 ]; then
    log "No pending tasks. Exiting."
    exit 0
  fi

  # 2. Vérifier l'usage des tokens
  USAGE=$(get_usage_percentage)
  log "Current usage: ${USAGE}%"

  # 3. Décision basée sur l'usage
  if [ "$USAGE" -ge 100 ]; then
    # Limite atteinte - notifier seulement
    log "Usage at 100% - Sending Discord notification"
    notify_discord "⚠️ **Limite de tokens atteinte!**\n\n📋 ${PENDING_TASKS} tâches en attente\n🔄 Renouvellement nécessaire\n\nRelance manuelle requise: \`cd $PROJECT_DIR && claude\`" "warning"

  elif [ "$USAGE" -ge 80 ]; then
    # Usage élevé - notifier et laisser décider
    log "Usage at ${USAGE}% - Warning notification"
    notify_discord "⚠️ **Usage tokens à ${USAGE}%**\n\n📋 ${PENDING_TASKS} tâches en attente\n\nContinuer? Lancer: \`cd $PROJECT_DIR && claude\`" "warning"

  else
    # Usage OK - relancer automatiquement
    log "Usage OK (${USAGE}%) - Auto-launching Claude"
    notify_discord "🚀 **Auto-relance Claude**\n\n📋 ${PENDING_TASKS} tâches en attente\n📊 Usage: ${USAGE}%\n\nClaude se relance automatiquement..." "success"

    # Relancer Claude
    launch_claude "Continue le projet. Lis CLAUDE.md et .claude/BACKLOG.md, puis travaille sur les tâches en cours."
  fi

  log "=== Check Complete ==="
}

# Exécution
main "$@"
