# Bibliothèque MCP & Skills

## Principe

**Quand il me manque une capacité, je dois:**
1. Vérifier si un MCP existe
2. L'installer si oui
3. Le créer si critique et inexistant
4. Documenter pour le futur

---

## 🔍 COMMENT CHERCHER UN MCP

### Sources de recherche

```bash
# NPM - MCPs officiels et communauté
npm search @modelcontextprotocol
npm search mcp-server

# GitHub - Recherche avancée
# https://github.com/search?q=mcp-server+language%3ATypeScript

# Awesome MCP List
# https://github.com/anthropics/awesome-mcp
```

### Template de recherche

Quand j'ai besoin d'une capacité:
```
Besoin: [DESCRIPTION]
Recherche: npm search mcp-[keyword]
Résultat: [TROUVÉ/NON TROUVÉ]
Action: [INSTALLER/CRÉER/CONTOURNER]
```

---

## ✅ MCPs INSTALLÉS

| MCP | Package | Usage | Config |
|-----|---------|-------|--------|
| GitHub | @modelcontextprotocol/server-github | PRs, Issues | ✅ ~/.claude/claude_desktop_config.json |
| PostgreSQL | @modelcontextprotocol/server-postgres | DB queries | ✅ ~/.claude/claude_desktop_config.json |

---

## 📦 MCPs À INSTALLER (Priorité Haute)

### 1. Slack/Discord Avancé
```json
{
  "slack": {
    "command": "npx",
    "args": ["-y", "@anthropic/mcp-slack"],
    "env": {
      "SLACK_BOT_TOKEN": "xoxb-..."
    }
  }
}
```
**Usage:** Notifications riches, channels, threads

### 2. Puppeteer/Browser
```json
{
  "puppeteer": {
    "command": "npx",
    "args": ["-y", "mcp-server-puppeteer"]
  }
}
```
**Usage:** Screenshots, PDFs, scraping, tests visuels

### 3. Notion
```json
{
  "notion": {
    "command": "npx",
    "args": ["-y", "mcp-server-notion"],
    "env": {
      "NOTION_API_KEY": "secret_..."
    }
  }
}
```
**Usage:** Documentation, bases de données

---

## 💡 MCPs À CRÉER

### mcp-smartproxy
```typescript
// Idée de structure
const tools = [
  "smartproxy.createProxy",
  "smartproxy.listProxies",
  "smartproxy.getUsage",
  "smartproxy.rotateIP",
];
```

### mcp-stripe-extended
```typescript
// Au-delà du CLI, pour automation
const tools = [
  "stripe.createSubscription",
  "stripe.cancelSubscription",
  "stripe.getCustomerPortalLink",
  "stripe.reconcileWebhooks",
];
```

### mcp-protonmail
```typescript
// Si le bridge le permet
const tools = [
  "proton.sendEmail",
  "proton.listEmails",
  "proton.searchEmails",
  "proton.createDraft",
];
```

---

## 🎬 SKILLS / LIBS À INTÉGRER

### Remotion (Vidéos Programmatiques)
```bash
pnpm add remotion @remotion/cli @remotion/player
```
**Usage:** Créer des vidéos marketing, démos, tutoriels

### React Email
```bash
pnpm add react-email @react-email/components
```
**Usage:** Templates emails transactionnels beaux

### Puppeteer/Playwright
```bash
pnpm add puppeteer playwright
```
**Usage:** Screenshots, PDFs, tests E2E, scraping

### Sharp (Images)
```bash
pnpm add sharp
```
**Usage:** Resize, optimize, watermark images

---

## 🔄 WORKFLOW D'AJOUT

### Quand j'ai besoin d'une nouvelle capacité:

```
1. IDENTIFIER LE BESOIN
   "Je ne peux pas [X]"

2. RECHERCHER
   - npm search mcp-[keyword]
   - GitHub "mcp-server [keyword]"
   - Vérifier awesome-mcp

3. SI TROUVÉ:
   a. Vérifier la qualité (stars, maintenance)
   b. Tester en local
   c. Ajouter à claude_desktop_config.json
   d. Documenter ici

4. SI NON TROUVÉ:
   a. CLI existe? → Utiliser via Bash
   b. API existe? → Créer adapter simple
   c. Critique? → Créer MCP complet
   d. Pas critique? → Contourner/Manuel

5. DOCUMENTER
   Ajouter dans ce fichier pour le futur
```

---

## 📊 MATRICE CAPACITÉS

| Capacité | Solution Actuelle | Amélioration Possible |
|----------|-------------------|----------------------|
| **Git/GitHub** | MCP GitHub | ✅ Optimal |
| **Database** | MCP Postgres | ✅ Optimal |
| **Notifications** | Discord webhook | MCP Slack/Discord |
| **Emails** | Manuel | MCP Gmail/Proton |
| **Paiements** | Stripe CLI | MCP Stripe custom |
| **Screenshots** | Manuel | MCP Puppeteer |
| **Vidéos** | Non | Remotion lib |
| **PDFs** | Non | Puppeteer/jsPDF |
| **Images** | Non | Sharp lib |
| **Scraping** | Non | Playwright/Puppeteer |

---

## 🆕 DEMANDER UN NOUVEAU MCP

Si tu identifies un besoin:
```
Ajoute MCP: [service] pour [usage]
```

Je rechercherai, évaluerai et documenterai.
