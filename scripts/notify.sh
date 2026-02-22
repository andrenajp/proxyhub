#!/bin/bash

# Discord Notification Script
# Usage: ./scripts/notify.sh "Message" [type]
# Types: info, success, warning, error

set -e

# Load webhook URL from .env.local
if [ -f ".env.local" ]; then
  export $(grep DISCORD_WEBHOOK_URL .env.local | xargs)
fi

if [ -z "$DISCORD_WEBHOOK_URL" ]; then
  echo "Error: DISCORD_WEBHOOK_URL not set"
  echo "Add it to .env.local or export it"
  exit 1
fi

MESSAGE="$1"
TYPE="${2:-info}"

# Colors for Discord embeds
case "$TYPE" in
  "success")
    COLOR=3066993  # Green
    EMOJI="✅"
    ;;
  "warning")
    COLOR=16776960 # Yellow
    EMOJI="⚠️"
    ;;
  "error")
    COLOR=15158332 # Red
    EMOJI="❌"
    ;;
  *)
    COLOR=3447003  # Blue
    EMOJI="ℹ️"
    ;;
esac

TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Send to Discord
curl -s -X POST "$DISCORD_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d "{
    \"embeds\": [{
      \"title\": \"$EMOJI ProxyHub - Claude\",
      \"description\": \"$MESSAGE\",
      \"color\": $COLOR,
      \"timestamp\": \"$TIMESTAMP\",
      \"footer\": {
        \"text\": \"Claude Autonomous Agent\"
      }
    }]
  }"

echo "Notification sent: $MESSAGE"
