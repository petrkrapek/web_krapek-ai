# krapek.ai – web

Statický web AI studia krapek.ai na Cloudflare Workers (stejný princip jako web-petrkrapek).

| Adresa | Co se stane |
|---|---|
| `krapek.ai` | web |
| `www.krapek.ai` | 301 na `krapek.ai` |
| `krapek.ai/cokoli-neexistujiciho` | 301 na úvod |
| `POST /api/kontakt` | kontaktní formulář → e-mail na info@krapek.ai |

## Co kde je

```
public/index.html   stránka (design Juice) – texty se upravují přímo tady
public/robots.txt   pravidla pro roboty + Content-Signal
public/sitemap.xml  mapa webu
public/llms.txt     stručný faktický profil pro AI vyhledávače
public/favicon.svg  ikona (logo ze stránky)
src/worker.js       přesměrování www, formulář, hlavičky
wrangler.jsonc      konfigurace (Worker web-krapek-ai, domény, e-mail)
test/               testy (spustí lokální wrangler dev)
```

## Příkazy

```bash
npm install
npm run dev      # lokální náhled na http://localhost:8787 (formulář e-mail jen simuluje)
npm test         # 7 testů: stránka, SEO soubory, přesměrování, formulář
npm run deploy   # nasadí Worker web-krapek-ai
```

## Nasazení z gitu (jako u petrkrapek.cz)

1. Na GitHubu vytvoř soukromý repozitář (např. `petrkrapek/web_krapek-ai`) a nahraj do něj tuto složku.
2. Cloudflare → Workers & Pages → Create → Import a repository → vyber repozitář.
   - Název Workeru musí být `web-krapek-ai` (stejný jako `name` ve `wrangler.jsonc`).
   - Deploy command: `npx wrangler deploy`
3. Od té chvíle stačí `git push` do hlavní větve.

Doména `krapek.ai` musí být v Cloudflare jako zóna. Vlastní domény (`krapek.ai`, `www.krapek.ai`) si Worker založí sám podle `routes` – pokud na nich už visí jiné DNS záznamy (A/CNAME), nejdřív je smaž.

## Kontaktní formulář (Cloudflare Email Service)

Formulář posílá e-mail z adresy `web@krapek.ai` na `info@krapek.ai`, odpověď jde rovnou tazateli (Reply-To).

Jednorázově zapni odesílání pro doménu:

```bash
npx wrangler email sending enable krapek.ai
```

nebo v Cloudflare → Compute → Email Service → Email Sending → Onboard domain. Cloudflare přidá DNS záznamy (SPF/DKIM). Na stávající MX záznamy (příjem pošty na info@krapek.ai) to nemá vliv.

Dokud odesílání nebude aktivní, formulář návštěvníkovi otevře jeho e-mailový program s předvyplněnou zprávou na info@krapek.ai, takže se žádný dotaz neztratí.

## Zkontroluj v administraci Cloudflare

- **SSL/TLS → Edge Certificates → Always Use HTTPS:** zapnuto.
- **Scrape Shield → Email Address Obfuscation:** může zůstat zapnuté, stránka s ním počítá.
- **Security → Settings → AI Crawler and Agent access policies:** Search a Agents na *Allow*.

## Po nasazení

- Google Search Console, Bing Webmaster Tools a Seznam Webmaster: přidej krapek.ai a odešli `sitemap.xml`.
- Ověř náhled odkazu v LinkedIn Post Inspector.
