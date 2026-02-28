#!/bin/bash
# System Check - Vérification rapide avant développement
# Usage: ./scripts/system-check.sh

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "ProxyHub System Check"
echo "====================="
echo ""

errors=0
warnings=0

# 1. Check required files
echo "Checking required files..."

required_files=(
    ".env"
    "package.json"
    "prisma/schema.prisma"
    "src/app/layout.tsx"
)

for file in "${required_files[@]}"; do
    if [ -f "$PROJECT_ROOT/$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file (missing)"
        ((errors++))
    fi
done

# 2. Check environment variables
echo ""
echo "Checking environment variables..."

if [ -f "$PROJECT_ROOT/.env" ]; then
    required_vars=(
        "DATABASE_URL"
        "NEXTAUTH_SECRET"
        "NEXTAUTH_URL"
    )

    for var in "${required_vars[@]}"; do
        if grep -q "^$var=" "$PROJECT_ROOT/.env"; then
            echo -e "  ${GREEN}✓${NC} $var"
        else
            echo -e "  ${RED}✗${NC} $var (not set)"
            ((errors++))
        fi
    done

    optional_vars=(
        "SMARTPROXY_API_KEY"
        "STRIPE_SECRET_KEY"
        "STRIPE_WEBHOOK_SECRET"
    )

    for var in "${optional_vars[@]}"; do
        if grep -q "^$var=" "$PROJECT_ROOT/.env"; then
            echo -e "  ${GREEN}✓${NC} $var"
        else
            echo -e "  ${YELLOW}!${NC} $var (optional, not set)"
            ((warnings++))
        fi
    done
else
    echo -e "  ${RED}✗${NC} .env file not found"
    ((errors++))
fi

# 3. Check dependencies
echo ""
echo "Checking dependencies..."

if [ -d "$PROJECT_ROOT/node_modules" ]; then
    echo -e "  ${GREEN}✓${NC} node_modules installed"
else
    echo -e "  ${YELLOW}!${NC} node_modules not installed"
    echo "      Run: pnpm install"
    ((warnings++))
fi

# 4. TypeScript check
echo ""
echo "Checking TypeScript..."

if [ -f "$PROJECT_ROOT/node_modules/.bin/tsc" ]; then
    cd "$PROJECT_ROOT"
    if pnpm tsc --noEmit 2>/dev/null; then
        echo -e "  ${GREEN}✓${NC} No TypeScript errors"
    else
        echo -e "  ${YELLOW}!${NC} TypeScript errors found"
        ((warnings++))
    fi
else
    echo -e "  ${YELLOW}!${NC} TypeScript not available"
fi

# Summary
echo ""
echo "====================="
if [ $errors -eq 0 ] && [ $warnings -eq 0 ]; then
    echo -e "${GREEN}All checks passed!${NC}"
    exit 0
elif [ $errors -eq 0 ]; then
    echo -e "${YELLOW}$warnings warning(s), but no critical errors.${NC}"
    exit 0
else
    echo -e "${RED}$errors error(s) and $warnings warning(s) found.${NC}"
    exit 1
fi
