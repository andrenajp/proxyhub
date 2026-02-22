#!/bin/bash

# Claude Helper - Scripts utilitaires pour le projet

set -e

CLAUDE_DIR=".claude"
SESSIONS_DIR="$CLAUDE_DIR/sessions"

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

case "$1" in
  "status")
    echo -e "${BLUE}=== ProxyHub Status ===${NC}"
    echo ""

    # Git status
    echo -e "${YELLOW}Git:${NC}"
    git status -s 2>/dev/null || echo "Not a git repo"
    echo ""

    # Tâches en cours
    echo -e "${YELLOW}Tâches en cours:${NC}"
    grep -E "^\- \[>\]" "$CLAUDE_DIR/BACKLOG.md" 2>/dev/null || echo "Aucune"
    echo ""

    # Tâches à faire (5 premières)
    echo -e "${YELLOW}Prochaines tâches:${NC}"
    grep -E "^\- \[ \]" "$CLAUDE_DIR/BACKLOG.md" 2>/dev/null | head -5 || echo "Aucune"
    echo ""

    # Dernier checkpoint
    echo -e "${YELLOW}Dernier checkpoint:${NC}"
    ls -t "$SESSIONS_DIR"/*.md 2>/dev/null | head -1 || echo "Aucun"
    ;;

  "checkpoint")
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    CHECKPOINT_FILE="$SESSIONS_DIR/checkpoint_$TIMESTAMP.md"

    mkdir -p "$SESSIONS_DIR"

    echo "# Checkpoint $TIMESTAMP" > "$CHECKPOINT_FILE"
    echo "" >> "$CHECKPOINT_FILE"
    echo "## Git Status" >> "$CHECKPOINT_FILE"
    git status -s >> "$CHECKPOINT_FILE" 2>/dev/null || echo "Not a git repo" >> "$CHECKPOINT_FILE"
    echo "" >> "$CHECKPOINT_FILE"
    echo "## Tâches en cours" >> "$CHECKPOINT_FILE"
    grep -E "^\- \[>\]" "$CLAUDE_DIR/BACKLOG.md" >> "$CHECKPOINT_FILE" 2>/dev/null || echo "Aucune" >> "$CHECKPOINT_FILE"
    echo "" >> "$CHECKPOINT_FILE"
    echo "## Recent commits" >> "$CHECKPOINT_FILE"
    git log --oneline -5 >> "$CHECKPOINT_FILE" 2>/dev/null || echo "N/A" >> "$CHECKPOINT_FILE"
    echo "" >> "$CHECKPOINT_FILE"
    echo "## Pour reprendre" >> "$CHECKPOINT_FILE"
    echo '```' >> "$CHECKPOINT_FILE"
    echo "Continue depuis le checkpoint $CHECKPOINT_FILE" >> "$CHECKPOINT_FILE"
    echo '```' >> "$CHECKPOINT_FILE"

    echo -e "${GREEN}Checkpoint créé: $CHECKPOINT_FILE${NC}"
    ;;

  "resume")
    LAST_CHECKPOINT=$(ls -t "$SESSIONS_DIR"/*.md 2>/dev/null | head -1)

    if [ -z "$LAST_CHECKPOINT" ]; then
      echo -e "${RED}Aucun checkpoint trouvé${NC}"
      exit 1
    fi

    echo -e "${BLUE}=== Dernier Checkpoint ===${NC}"
    echo ""
    cat "$LAST_CHECKPOINT"
    echo ""
    echo -e "${YELLOW}Copie le contenu ci-dessus pour reprendre avec Claude${NC}"
    ;;

  "backlog")
    echo -e "${BLUE}=== Backlog ===${NC}"
    cat "$CLAUDE_DIR/BACKLOG.md"
    ;;

  "health")
    echo -e "${BLUE}=== Health Check ===${NC}"

    # Check Node
    echo -n "Node.js: "
    node --version 2>/dev/null || echo -e "${RED}Not installed${NC}"

    # Check pnpm
    echo -n "pnpm: "
    pnpm --version 2>/dev/null || echo -e "${RED}Not installed${NC}"

    # Check git
    echo -n "Git: "
    git --version 2>/dev/null || echo -e "${RED}Not installed${NC}"

    # Check if project initialized
    echo -n "Project: "
    if [ -f "package.json" ]; then
      echo -e "${GREEN}Initialized${NC}"
    else
      echo -e "${YELLOW}Not initialized${NC}"
    fi

    # Check types (if TS project)
    if [ -f "tsconfig.json" ]; then
      echo -n "TypeScript: "
      pnpm tsc --noEmit 2>/dev/null && echo -e "${GREEN}OK${NC}" || echo -e "${RED}Errors${NC}"
    fi

    # Check tests (if test script exists)
    if grep -q '"test"' package.json 2>/dev/null; then
      echo -n "Tests: "
      pnpm test 2>/dev/null && echo -e "${GREEN}Passing${NC}" || echo -e "${RED}Failing${NC}"
    fi
    ;;

  "secrets")
    echo -e "${BLUE}=== Secrets Status ===${NC}"

    if [ -f ".env.local" ]; then
      echo -e "${GREEN}.env.local exists${NC}"
      echo "Variables defined:"
      grep -E "^[A-Z_]+=" .env.local | cut -d= -f1 | sed 's/^/  - /'
    else
      echo -e "${YELLOW}.env.local not found${NC}"
    fi

    if [ -f ".env.example" ]; then
      echo ""
      echo "Required (from .env.example):"
      grep -E "^[A-Z_]+=" .env.example | cut -d= -f1 | sed 's/^/  - /'
    fi
    ;;

  "clean")
    echo -e "${YELLOW}Cleaning temporary files...${NC}"
    rm -rf node_modules/.cache
    rm -rf .next
    rm -rf .turbo
    echo -e "${GREEN}Done${NC}"
    ;;

  *)
    echo "ProxyHub Claude Helper"
    echo ""
    echo "Usage: ./scripts/claude-helper.sh [command]"
    echo ""
    echo "Commands:"
    echo "  status      Show current project status"
    echo "  checkpoint  Create a session checkpoint"
    echo "  resume      Show last checkpoint for resuming"
    echo "  backlog     Show full backlog"
    echo "  health      Run health checks"
    echo "  secrets     Check secrets/env status"
    echo "  clean       Clean temporary files"
    ;;
esac
