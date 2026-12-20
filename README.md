# BLINK

A responsive, static crypto market and community portfolio dashboard built with HTML, CSS and vanilla JavaScript.

## Run
- Extract the archive and open `index.html` in a browser for the basic interface.
- For service workers, offline caching and PWA installation, serve the folder over localhost or HTTPS. From the extracted folder run `python -m http.server 8080` and open http://localhost:8080.
- Deploy all files to any static HTTPS host. No build command is required.

## Included
- Dashboard and interactive candlestick chart with asset selection, date ranges and OHLC hover.
- 31 supplied portfolio snapshots, including zaso at rank 1.
- Portfolio holdings, allocation and CSV export.
- Searchable leaderboard and local follows.
- CoinGecko public price and OHLC requests; DEX Screener Solana discovery and token/contract search.
- Local watchlists, cached market data, offline shell, and PWA manifest.

## Data and current limits
The 31 profiles and their amounts are imported user-supplied snapshots, not verified wallet balances. Values are kept as supplied, rather than recalculated using current market prices or rounded quantities. Actual verified ownership, live trading, public registration, portfolio history and price notifications are unavailable. The product never requests private keys or seed phrases.

Live public data depends on the API providers, browser CORS behavior and their rate limits. Unavailable prices display dashes. Cached quotes are labeled; if no historical prices can be retrieved, the candlestick panel shows explicitly labeled illustrative candles. Solana discovery uses DEX Screener public listings; it does not represent a direct Pump.fun trading integration. Supabase authentication and community storage require the included SQL migration.

Guest preferences are stored locally. Registered members use Supabase for community data and watchlists.

## Mobile layout
BLINK includes a mobile token list, rankings, snapshot feed, local notifications and a personal profile. Feed items summarize the imported holdings. Preview likes and preferences are local. Period returns, deposits, perpetual contracts, clans and rewards are unavailable. The device supplies its own clock and status bar.
DM Sans is bundled under the SIL Open Font License (OFL.txt). Token icons from spothq/cryptocurrency-icons.

## Supabase setup
Run blink.sql from the ZIP root once in the BLINK project's SQL Editor. In Authentication → URL Configuration, allow the exact hosted URL including trailing slash for email confirmation. Set Site URL to the active host. Use HTTPS or localhost. Open the email link in the same browser. The site uses a publishable key only. Rotate any exposed database credentials. Keep the private preview private until you are ready to accept registrations.
Sign in and claim a unique lowercase username after email confirmation. The 31 imported snapshots remain separate from member accounts. Member posts and profile photos are visible to authenticated members. Watchlists are private. Replies and likes generate activity on refresh. The first version loads up to 100 posts and 1000 records per other collection. Profile images are resized locally before saving. PumpPortal events appear while Pump.fun is open, with DEX Screener lookups on selection. No order execution.
