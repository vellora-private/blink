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
Sign in and claim a unique lowercase username after email confirmation. The zaso member can display a linked, unverified snapshot after the separate link-zaso.sql migration. Existing installations should skip blink.sql. The account owner can review a local bio in Edit profile before saving it. Member posts and profile photos are visible to authenticated members. Watchlists are private. Replies and likes generate activity on refresh. The first version loads up to 100 posts and 1000 records per other collection. Profile images are resized locally before saving. PumpPortal events appear while Pump.fun is open, with DEX Screener lookups on selection. Only virtual paper orders are supported.

## Memecoin paper trading

Deploy the contents of this folder together, including paper.js, paper.css and sw.js. No new SQL is required. Open #trade or choose Trade from Discover. Mobile Home has a Trade memecoins link.

- DEX prices uses recent Solana profiles and symbol or mint searches from DEX Screener. Results may include non-meme tokens. Check mint addresses. Only pairs with positive USD liquidity and price are available. Newly launched tokens may take time to appear.
- Quotes are sampled about every 15 seconds. Receipt time is local and upstream data may lag. Charts group three session samples per candle. Practice uses separate fictional tokens and synthetic prices every three seconds.
- Each browser account and mode starts with $10,000 virtual USD. Buys use USD including fees. Sells use token quantities. Paper fills use a 0.3% fee and approximate adverse slippage of 0.1% plus order value divided by liquidity. Fills above 5% slippage are blocked. No network fees or routing simulation. Cost basis uses weighted average including buy fees.
- Limit prices apply to simulated fills before fees. Reservations reduce available amounts. Matching requires an active Trade page with fresh quotes. Crossings between polls can be missed. There is no background execution, server synchronization or server-verified ranking. Use a single trading tab. Clearing browser storage erases paper history. Reset applies to the selected account and mode only.
- The existing community leaderboard and imported portfolio remain separate from paper funds. No wallet signatures, deposits or withdrawals.

## Combined leaderboard

Upload the files together, including ranking.js. Home and Leaderboard use your latest DEX paper equity from Trade. Open Trade to refresh prices. All entries are ordered by USD value. Imported balances and paper equity remain distinct entries, even for matching display names. Synthetic Practice funds are excluded. An account starts with $10,000. Guest and signed-in books are separate.

For optional sharing, run paper-ranking.sql once in the Supabase SQL Editor after the existing profiles schema is installed. Do not rerun blink.sql on existing installations. Sign in and choose Share score on Leaderboard. Members see the username, amount and timestamp of the last shared snapshot. Use Update score or Unshare to change it. Local resets do not remove shared scores. Other members see updates when reloading the board. The board loads up to 1,000 shared scores and replaces your shared row with your current local value on this browser. Scores are self-reported, unsuitable for prizes or verification.

## Rename the trading feature

Deploy the updated site files together once. For later renames, edit only config.js in the same directory as index.html. Change name for the full title and badge for compact labels, rank, equity, and search. Keep the quotes around both values. Upload config.js and refresh the app. The virtual-funds notices and the separate synthetic Practice mode stay visible. Existing storage keys, scripts and SQL names remain unchanged. No database migration is needed for renaming.
