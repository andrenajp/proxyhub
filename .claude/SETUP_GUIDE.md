# Guide de Configuration - Outils d'Autonomie

## État des configurations

| Outil | Status | Vérifié |
|-------|--------|---------|
| Bitwarden CLI | ⏳ En cours | [ ] |
| GitHub MCP | ⏳ En cours | [ ] |
| PostgreSQL MCP | ⏳ En cours | [ ] |
| Discord Webhook | ⏳ En cours | [ ] |

---

# 1️⃣ BITWARDEN CLI

## Étape 1.1: Installation

```bash
brew install bitwarden-cli
```

## Étape 1.2: Login

```bash
bw login
```
→ Entre ton email et master password
→ Note le message de session

## Étape 1.3: Test

```bash
# Unlock (à faire à chaque session terminal)
export BW_SESSION=$(bw unlock --raw)

# Vérifier que ça marche
bw status
# Doit afficher: {"status":"unlocked",...}

# Générer un mot de passe test
bw generate -ulns --length 24
```

## Étape 1.4: Script helper

Ajoute dans ton `~/.zshrc` ou `~/.bashrc`:
```bash
# Bitwarden unlock helper
bwu() {
  export BW_SESSION=$(bw unlock --raw)
  echo "Bitwarden unlocked ✓"
}
```

Puis: `source ~/.zshrc`

## Vérification
Dis-moi: "Bitwarden OK" quand c'est fait.

---

# 2️⃣ GITHUB MCP

## Étape 2.1: Créer un Personal Access Token

1. Va sur: https://github.com/settings/tokens?type=beta
2. Clique "Generate new token"
3. Nom: `claude-code-proxyhub`
4. Expiration: 90 days (ou plus)
5. Repository access: "Only select repositories" → sélectionne ton repo (ou "All repositories")
6. Permissions:
   - **Contents**: Read and write
   - **Issues**: Read and write
   - **Pull requests**: Read and write
   - **Metadata**: Read-only (auto)
7. Generate token
8. **COPIE LE TOKEN** (tu ne le reverras plus)

## Étape 2.2: Créer le fichier de config MCP

```bash
mkdir -p ~/.claude
touch ~/.claude/claude_desktop_config.json
```

## Étape 2.3: Ajouter la config

Ouvre `~/.claude/claude_desktop_config.json` et mets:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "TON_TOKEN_ICI"
      }
    }
  }
}
```

## Vérification
Dis-moi: "GitHub MCP OK" + le nom de ton repo GitHub (si déjà créé)

---

# 3️⃣ POSTGRESQL MCP

## Étape 3.1: Connection String

Tu auras besoin d'une DATABASE_URL. Format:
```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

### Option A: PostgreSQL Local
```bash
# Installer
brew install postgresql@15
brew services start postgresql@15

# Créer DB
createdb proxyhub_dev

# Ta connection string sera:
postgresql://localhost:5432/proxyhub_dev
```

### Option B: Railway (recommandé pour prod)
1. Va sur https://railway.app
2. New Project → Provision PostgreSQL
3. Copie la connection string depuis Variables

### Option C: Neon (serverless gratuit)
1. Va sur https://neon.tech
2. Create project
3. Copie la connection string

## Étape 3.2: Ajouter au MCP config

Modifie `~/.claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "TON_TOKEN"
      }
    },
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "postgresql://...TA_CONNECTION_STRING..."]
    }
  }
}
```

## Vérification
Dis-moi: "PostgreSQL MCP OK" + quelle option tu as choisie (Local/Railway/Neon)

---

# 4️⃣ DISCORD WEBHOOK

## Étape 4.1: Créer un serveur Discord (si pas déjà fait)

1. Discord → + → Create My Own → For me and my friends
2. Nom: "ProxyHub Alerts" (ou ce que tu veux)

## Étape 4.2: Créer un channel pour les alertes

1. Clic droit sur le serveur → Create Channel
2. Nom: `#claude-alerts`
3. Type: Text

## Étape 4.3: Créer le Webhook

1. Clic droit sur `#claude-alerts` → Edit Channel
2. Integrations → Webhooks → New Webhook
3. Nom: `Claude Bot`
4. Copie l'URL du webhook

L'URL ressemble à:
```
https://discord.com/api/webhooks/123456789/abcdefg...
```

## Étape 4.4: Stocker le webhook

Je vais créer un script pour l'utiliser:

```bash
# Dans le projet, crée .env.local et ajoute:
DISCORD_WEBHOOK_URL="ton_url_webhook"
```

## Vérification
Dis-moi: "Discord OK" et colle l'URL du webhook (je la mettrai dans la config)

---

# ✅ CHECKLIST FINALE

Après avoir tout configuré, dis-moi:

```
Bitwarden: OK/KO
GitHub MCP: OK/KO + nom du repo
PostgreSQL: OK/KO + Local/Railway/Neon
Discord: OK/KO + URL webhook
```

Je mettrai à jour les configs et on vérifiera que tout fonctionne.
