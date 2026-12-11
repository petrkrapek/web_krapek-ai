# krapek.ai – web

Astro sestavuje stránky do statického HTML. Cloudflare Worker obsluhuje soubory z `dist/`, přesměrování a HTTP hlavičky.

| Adresa | Co se stane |
|---|---|
| `krapek.ai` | web |
| `www.krapek.ai` | 301 na `krapek.ai` |
| `krapek.ai/cokoli-neexistujiciho` | 301 na úvod |
| `krapek.ai/kontakt` | kontaktní stránka (e-mail a adresy) |

## Co kde je

```
src/pages/index.astro    obsah hlavní stránky
src/pages/kontakt.astro  obsah kontaktní stránky
src/layouts/             HTML dokument a metadata
src/components/          společná hlavička a patička
src/styles/              společné styly a styly jednotlivých stránek
public/                  favicon.svg, robots.txt, llms.txt a sitemap.xml
src/worker.js            přesměrování a HTTP hlavičky
wrangler.jsonc           konfigurace Workeru a domén
test/                    integrační testy přes lokální Worker
```

## Lokální vývoj

Použij Node.js 24 LTS a npm.

```bash
npm ci
npm run dev          # Astro s živým náhledem na http://localhost:4321
npm run build        # sestaví web do dist/
npm run dev:worker   # náhled s pravidly Workeru na http://localhost:8787
npm test             # sestaví web a otestuje ho přes lokální Wrangler
```

## Nasazení na Cloudflare Workers

V nastavení Workers Builds pro hlavní větev ponech deploy command `npx wrangler deploy` a samostatný build command můžeš nechat prázdný. Wrangler spouští `npm run build` podle `wrangler.jsonc` a nasazuje výstup z `dist/`. Pro ruční nasazení slouží `npm run deploy`.

Worker používá jméno `web-krapek-ai` a vlastní domény `krapek.ai` a `www.krapek.ai` ze stávající konfigurace.

## Zkontroluj v administraci Cloudflare

- **SSL/TLS → Edge Certificates → Always Use HTTPS:** zapnuto.
- **Scrape Shield → Email Address Obfuscation:** může zůstat zapnuté, stránka s ním počítá.
- **Security → Settings → AI Crawler and Agent access policies:** Search a Agents na *Allow*.

## Po nasazení

- Google Search Console, Bing Webmaster Tools a Seznam Webmaster: přidej krapek.ai a odešli `sitemap.xml`.
- Ověř náhled odkazu v LinkedIn Post Inspector.
