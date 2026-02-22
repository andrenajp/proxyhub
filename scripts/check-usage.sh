#!/bin/bash

# Check Claude API Usage
# Retourne le pourcentage d'utilisation des tokens

set -e

# Configuration
ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}"
USAGE_THRESHOLD="${USAGE_THRESHOLD:-80}"  # Pourcentage avant alerte

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Charger les variables d'environnement
if [ -f ".env.local" ]; then
  export $(grep -E "^(ANTHROPIC_API_KEY|DISCORD_WEBHOOK_URL)" .env.local | xargs)
fi

# Vérifier la clé API
if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "Error: ANTHROPIC_API_KEY not set"
  echo "Add it to .env.local or export it"
  exit 1
fi

# Récupérer l'usage via l'API Anthropic
# Note: Cette API peut varier selon le plan
get_usage() {
  # Méthode 1: API billing (si disponible)
  RESPONSE=$(curl -s "https://api.anthropic.com/v1/usage" \
    -H "x-api-key: $ANTHROPIC_API_KEY" \
    -H "anthropic-version: 2023-06-01" 2>/dev/null)

  if echo "$RESPONSE" | grep -q "usage"; then
    echo "$RESPONSE"
    return 0
  fi

  # Méthode 2: Fallback - estimation basée sur le fichier de session
  # On compte les échanges dans la session actuelle
  if [ -f ".claude/sessions/activity.log" ]; then
    EXCHANGES=$(wc -l < ".claude/sessions/activity.log" | tr -d ' ')
    # Estimation: ~1000 tokens par échange en moyenne
    # Limite typique: ~100k tokens par heure
    ESTIMATED_USAGE=$((EXCHANGES * 1000))
    LIMIT=100000
    PERCENTAGE=$((ESTIMATED_USAGE * 100 / LIMIT))
    echo "{\"estimated\": true, \"percentage\": $PERCENTAGE, \"exchanges\": $EXCHANGES}"
    return 0
  fi

  echo "{\"error\": \"Cannot determine usage\"}"
  return 1
}

# Fonction principale
main() {
  USAGE_DATA=$(get_usage)

  # Extraire le pourcentage (adapté selon la réponse API)
  if echo "$USAGE_DATA" | grep -q "estimated"; then
    PERCENTAGE=$(echo "$USAGE_DATA" | grep -oE '"percentage": [0-9]+' | grep -oE '[0-9]+')
  else
    # Parser la réponse API réelle si disponible
    PERCENTAGE=$(echo "$USAGE_DATA" | jq -r '.usage_percentage // 0' 2>/dev/null || echo "0")
  fi

  # Afficher le résultat
  echo "Usage: ${PERCENTAGE}%"

  # Retourner le pourcentage pour utilisation par d'autres scripts
  echo "$PERCENTAGE" > /tmp/claude_usage_percentage

  # Code de sortie basé sur le seuil
  if [ "$PERCENTAGE" -ge 100 ]; then
    echo -e "${RED}LIMIT REACHED${NC}"
    exit 2
  elif [ "$PERCENTAGE" -ge "$USAGE_THRESHOLD" ]; then
    echo -e "${YELLOW}WARNING: Approaching limit${NC}"
    exit 1
  else
    echo -e "${GREEN}OK${NC}"
    exit 0
  fi
}

main "$@"
