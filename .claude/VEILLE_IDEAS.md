# Veille Technologique & Idées

## Principe
Ce fichier est ma "boîte à idées". J'y note:
- Améliorations potentielles
- Nouvelles technos à explorer
- Optimisations possibles
- Intégrations futures
- Idées business

---

## 🧩 BIBLIOTHÈQUE MCP & SKILLS

### Concept
Quand il me manque une capacité, je dois me poser la question:
**"Est-ce qu'un MCP ou un skill existe pour ça?"**

Si oui → L'installer et l'utiliser
Si non → Le créer ou contourner

### MCPs à Explorer / Installer

| MCP | Usage | Lien | Status |
|-----|-------|------|--------|
| **@anthropic/mcp-github** | Issues, PRs, code | npm | ✅ Installé |
| **@anthropic/mcp-postgres** | Requêtes DB | npm | ✅ Installé |
| **mcp-protonmail** | Emails ProtonMail | À chercher | 🔍 À explorer |
| **mcp-stripe** | Paiements, subscriptions | À créer? | 💡 Idée |
| **mcp-discord** | Messages, webhooks avancés | À chercher | 🔍 À explorer |
| **mcp-notion** | Documentation, bases | Existe | 🔍 À explorer |
| **mcp-linear** | Gestion projet | Existe | 🔍 À explorer |
| **mcp-figma** | Designs, assets | Existe | 🔍 À explorer |
| **mcp-browserbase** | Navigateur headless | Existe | 🔍 À explorer |
| **mcp-puppeteer** | Automation web | Existe | 🔍 À explorer |

### Skills à Explorer / Créer

| Skill | Usage | Existe? | Status |
|-------|-------|---------|--------|
| **remotion** | Création vidéos programmatiques | Lib JS | 💡 À intégrer |
| **screenshot-to-code** | UI depuis image | Existe | 🔍 À explorer |
| **pdf-generator** | Factures, rapports | Libs dispo | 💡 À créer |
| **email-templates** | Emails HTML | MJML/React Email | 💡 À intégrer |
| **og-image-generator** | Images SEO | Vercel/OG | 💡 À intégrer |
| **sitemap-generator** | SEO automatique | next-sitemap | 💡 À intégrer |

### MCPs Wallet / Paiement

| Service | MCP Existant? | Alternative |
|---------|---------------|-------------|
| Stripe | Non officiel | CLI `stripe` |
| PayPal | Non | API REST |
| Wise | Non | API REST |
| Revolut Business | Non | API REST |
| Crypto (Metamask) | Non | ethers.js |

### MCPs Communication

| Service | MCP Existant? | Alternative |
|---------|---------------|-------------|
| ProtonMail | Non | Bridge + IMAP? |
| Gmail | mcp-gmail existe | À tester |
| Slack | mcp-slack existe | ✅ À installer |
| Discord | Partiel | Webhooks |
| Telegram | mcp-telegram | 🔍 À explorer |
| WhatsApp | Non | API Business |

### MCPs Création Contenu

| Service | MCP/Lib | Usage |
|---------|---------|-------|
| Remotion | Lib JS | Vidéos programmatiques |
| FFmpeg | CLI | Traitement vidéo |
| Sharp | Lib JS | Traitement images |
| Puppeteer | MCP existe | Screenshots, PDFs |
| Playwright | Lib | Tests + scraping |

### Workflow d'Ajout MCP

```
1. Besoin détecté → "Je ne peux pas faire X"
2. Recherche → npm search mcp-[service], GitHub
3. Si existe:
   - Vérifier compatibilité
   - Ajouter à claude_desktop_config.json
   - Tester
   - Documenter dans ce fichier
4. Si n'existe pas:
   - Évaluer si CLI/API suffit
   - Sinon, créer le MCP (template dispo)
   - Publier pour la communauté?
```

### Registre MCPs Connus

**Officiels Anthropic:**
- @modelcontextprotocol/server-github
- @modelcontextprotocol/server-postgres
- @modelcontextprotocol/server-filesystem
- @modelcontextprotocol/server-brave-search
- @modelcontextprotocol/server-slack

**Communauté (à vérifier):**
- mcp-server-notion
- mcp-server-linear
- mcp-server-figma
- mcp-server-puppeteer
- mcp-server-youtube

**À créer pour ce projet:**
- mcp-smartproxy (notre provider)
- mcp-privateproxy (notre provider)
- mcp-proxyhub-admin (notre dashboard)

---

## 💡 IDÉES À EXPLORER

### Performance
| Idée | Impact | Complexité | Status |
|------|--------|------------|--------|
| Edge functions pour API proxy | Latence -50% | Moyenne | À étudier |
| Redis cache pour sessions | Scalabilité | Faible | À faire |
| Image optimization (next/image) | UX + SEO | Faible | À faire |
| Lazy loading composants | First paint | Faible | À faire |

### Features Produit
| Idée | Valeur Business | Complexité | Status |
|------|-----------------|------------|--------|
| API publique pour clients | Rétention ++ | Haute | Future |
| Dashboard analytics temps réel | Différenciation | Moyenne | V2 |
| Multi-langue (i18n) | Marché global | Moyenne | V2 |
| Programme d'affiliation | Acquisition | Moyenne | V2 |
| Système de crédits prépayés | Cash flow + | Moyenne | À étudier |

### Intégrations Possibles
| Service | Usage | Priorité |
|---------|-------|----------|
| Intercom/Crisp | Support chat | Moyenne |
| Plausible/Posthog | Analytics privacy-first | Haute |
| Resend | Emails transactionnels | Haute |
| Lemon Squeezy | Alternative Stripe | Basse |
| Paddle | Taxes automatiques | Moyenne |

### DevEx & Automatisation
| Idée | Bénéfice | Status |
|------|----------|--------|
| Storybook pour composants | Doc UI auto | À étudier |
| Playwright tests E2E | Confiance deploy | À faire |
| Preview deployments | Review facile | Config Vercel |
| GitHub Actions CI | Tests auto | À faire |
| Dependabot | Sécurité deps | À activer |

---

## 🔬 VEILLE TECHNO

### À Surveiller
| Techno | Pourquoi | Lien |
|--------|----------|------|
| Next.js 15 | Server Actions améliorés | nextjs.org |
| Prisma 6 | Performance + | prisma.io |
| tRPC v11 | Nouvelles features | trpc.io |
| Bun | Alternative Node plus rapide | bun.sh |
| Drizzle ORM | Alternative Prisma légère | drizzle.team |

### Tendances Proxy Market
| Tendance | Impact Projet |
|----------|---------------|
| Residential proxies en hausse | Focus produit |
| Anti-detect browsers | Intégration possible? |
| SOCKS5 demand | Vérifier providers |
| Mobile proxies | Nouveau segment |

---

## 🚀 OPTIMISATIONS DÉTECTÉES

### Code
| Fichier | Problème | Solution | Status |
|---------|----------|----------|--------|
| - | - | - | - |

### Infra
| Aspect | Actuel | Amélioration | Status |
|--------|--------|--------------|--------|
| - | - | - | - |

### Coûts
| Poste | Coût Actuel | Optimisation | Économie |
|-------|-------------|--------------|----------|
| - | - | - | - |

---

## 📝 NOTES DE VEILLE

### [Date] - [Sujet]
<!-- Template pour notes de veille -->
```
Source: [URL]
Résumé: [2-3 phrases]
Application projet: [Comment ça nous aide]
Action: [À faire ou juste noter]
```

---

## 🎯 BACKLOG IDÉES (Non prioritaire)

Ces idées ne sont pas dans le BACKLOG principal mais méritent d'être gardées:

1. **Mode white-label** - Permettre aux revendeurs de personnaliser
2. **API GraphQL** - Alternative à REST pour certains clients
3. **Proxy rotation automatique** - Feature premium
4. **Géo-targeting avancé** - Ville/ASN level
5. **Usage alerts** - Notifications quota atteint
6. **Team accounts** - Multi-utilisateurs par compte
7. **Bulk operations** - Import/export CSV de proxies
8. **Status page publique** - betteruptime ou similaire

---

## 🔄 PROCESS DE VEILLE

1. **Quotidien:** Je note les idées qui émergent pendant le dev
2. **Hebdo:** Review des idées, priorisation
3. **Mensuel:** Évaluation des technos à surveiller
4. **Par release:** Intégrer les quick wins

---

## COMMENT AJOUTER UNE IDÉE

Dis-moi simplement:
```
Ajoute à la veille: [ton idée]
```

Ou:
```
Note pour plus tard: [amélioration]
```

Je l'ajouterai ici automatiquement.
