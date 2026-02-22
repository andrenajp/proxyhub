# MCP (Model Context Protocol) - Configuration

## Qu'est-ce que MCP?

MCP permet d'étendre mes capacités en connectant des services externes.
Je peux ainsi interagir directement avec des APIs, bases de données, etc.

---

## MCPs Recommandés pour ce Projet

### 1. MCP Filesystem (Natif)
**Déjà actif** - Me permet de lire/écrire des fichiers.

### 2. MCP GitHub
**Usage:** Créer PRs, issues, gérer le repo
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "<token>"
      }
    }
  }
}
```

### 3. MCP PostgreSQL
**Usage:** Requêtes DB directes, debug, migrations
```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "DATABASE_URL": "<connection-string>"
      }
    }
  }
}
```

### 4. MCP Slack/Discord
**Usage:** Notifications, alertes, rapports
```json
{
  "mcpServers": {
    "slack": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-slack"],
      "env": {
        "SLACK_BOT_TOKEN": "<token>",
        "SLACK_CHANNEL": "#proxyhub-alerts"
      }
    }
  }
}
```

### 5. MCP Brave Search
**Usage:** Recherche web pour documentation, solutions
```json
{
  "mcpServers": {
    "brave-search": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-brave-search"],
      "env": {
        "BRAVE_API_KEY": "<key>"
      }
    }
  }
}
```

### 6. MCP Sentry
**Usage:** Voir erreurs prod, debugger
```json
{
  "mcpServers": {
    "sentry": {
      "command": "npx",
      "args": ["-y", "mcp-server-sentry"],
      "env": {
        "SENTRY_AUTH_TOKEN": "<token>",
        "SENTRY_ORG": "proxyhub"
      }
    }
  }
}
```

---

## Configuration Claude Desktop

Fichier: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      }
    },
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "DATABASE_URL": "${DATABASE_URL}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/andrena/Documents/proxyProject"
      ]
    }
  }
}
```

---

## MCPs Custom à Créer

### MCP Proxy Providers
Pour interagir directement avec Smartproxy/PrivateProxy:

```typescript
// mcp-proxy-providers/src/index.ts
import { Server } from "@modelcontextprotocol/sdk/server";

const server = new Server({
  name: "proxy-providers",
  version: "1.0.0",
});

server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "smartproxy_create",
      description: "Create a new proxy on Smartproxy",
      inputSchema: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["residential", "datacenter"] },
          country: { type: "string" },
          quantity: { type: "number" },
        },
      },
    },
    {
      name: "smartproxy_list",
      description: "List active proxies",
    },
    {
      name: "privateproxy_create",
      description: "Create proxy on PrivateProxy",
    },
    // ...
  ],
}));
```

### MCP Health Monitor
Pour surveiller l'état des services:

```typescript
// mcp-health-monitor/src/index.ts
server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "check_all_providers",
      description: "Check health of all proxy providers",
    },
    {
      name: "check_stripe",
      description: "Verify Stripe connectivity",
    },
    {
      name: "check_database",
      description: "Test database connection",
    },
    {
      name: "get_error_summary",
      description: "Get recent errors from Sentry",
    },
  ],
}));
```

---

## Installation des MCPs

```bash
# Créer dossier MCPs
mkdir -p ~/mcp-servers

# Cloner les MCPs officiels nécessaires
cd ~/mcp-servers
npx @modelcontextprotocol/create-server proxy-providers
npx @modelcontextprotocol/create-server health-monitor

# Les configurer...
```

---

## Vérification MCP Actifs

Quand tu me demandes de vérifier mes MCPs:
```
Liste tes MCPs actifs et leurs capacités
```

Je répondrai avec la liste des outils disponibles.
