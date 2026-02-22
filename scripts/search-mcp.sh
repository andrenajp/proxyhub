#!/bin/bash

# Search for MCP packages
# Usage: ./scripts/search-mcp.sh [keyword]

set -e

KEYWORD="${1:-}"

if [ -z "$KEYWORD" ]; then
  echo "Usage: ./scripts/search-mcp.sh [keyword]"
  echo "Example: ./scripts/search-mcp.sh slack"
  exit 1
fi

echo "🔍 Searching for MCP: $KEYWORD"
echo "================================"
echo ""

# Search NPM for official MCPs
echo "📦 NPM - Official (@modelcontextprotocol):"
npm search "@modelcontextprotocol $KEYWORD" 2>/dev/null | head -10 || echo "  No results"
echo ""

# Search NPM for community MCPs
echo "📦 NPM - Community (mcp-server):"
npm search "mcp-server $KEYWORD" 2>/dev/null | head -10 || echo "  No results"
echo ""

echo "📦 NPM - Community (mcp-):"
npm search "mcp-$KEYWORD" 2>/dev/null | head -10 || echo "  No results"
echo ""

# Suggest GitHub search
echo "🔗 GitHub Search URLs:"
echo "  https://github.com/search?q=mcp-$KEYWORD+language%3ATypeScript"
echo "  https://github.com/search?q=mcp-server-$KEYWORD"
echo ""

# Check awesome-mcp
echo "📚 Check Awesome MCP List:"
echo "  https://github.com/anthropics/awesome-mcp"
echo ""

echo "================================"
echo "✅ Search complete for: $KEYWORD"
