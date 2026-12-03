# Turn By Turn — lottery website (demo)

A TurnByTurn-branded lottery and casino site for Nigeria. Its page layouts follow a
white-label lottery portal (icon navigation, banner strip, game cards with countdowns, game
tile lobbies, jackpot reel, results cards) and it uses TBT colours, fonts, logo and imagery:

- **Home:** hero carousel, draw cards with live countdowns, a live 5-minute draw, jackpot band, offers and latest results.
- **Lottery:** game lobby, plus a ticket screen for each game (number grid, Quick pick, stakes, bet slip, purchase, printable-style receipt).
- **Results:** per-game draw history with a date jump.
- **Account:** login, registration with OTP, forgotten password, and an account area. The account area has profile, tickets, wallet (deposit/withdraw), transactions, bonus, inbox, refer a friend and play limits.
- **NPFL betting:** waitlist page with a slot for a licensed sportsbook provider.
- **Content:** promotions, FAQ, how to play, and draft legal pages (responsible gaming, terms, privacy, cookies).

No code, artwork or text was copied from the reference site. Game names, rules and
prize tables are TurnByTurn samples.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production build
npm run lint
```

Demo login: mobile **801 234 5678**, password **Demo1234!** (also offered in the login dialog).
“Reset demo” in the top banner restores the starting data.

## What's simulated

Everything a real platform would do server-side runs in the browser and is stored in
`localStorage` (key `tbt-demo-state`):

| Area | Where | Notes |
| --- | --- | --- |
| Accounts, OTP, wallet, tickets, bonuses, inbox | `src/lib/demo/` | `api.ts` is the only module the UI calls. Replace its function bodies with calls to the real player-account platform. |
| Draw schedules and results | `src/lib/games.ts` | Results are deterministic per draw ID (seeded RNG), so every device sees the same numbers. Winners/payout totals are simulated. |
| Settlement | `src/lib/demo/engine.ts` | Tickets settle when their draw time passes; winnings, bonus release and withdrawals post as transactions and inbox messages. |
| NPFL sportsbook | `src/lib/integrations.ts` | Set `NEXT_PUBLIC_SPORTSBOOK_URL` to embed a provider; unset shows the waitlist. |

Sample draw games (all times WAT), defined in `src/lib/games.ts`:

| Game | Format | Draws |
| --- | --- | --- |
| Turn 5 Jackpot | 5/49 + Turn Ball 1/10 | Wed & Sat 20:00 |
| Daily Turn | 5/36 | Daily 21:00 |
| Lucky 90 | Pick 2–5 of 90, all must play | Daily 13:00 & 19:00 |
| Quick Turn | 1–10 spots of 80, 20 drawn | Every 5 minutes |
| Turn 6 Bonus | 6/42 + Bonus Ball 1/10 | Tue & Fri 20:30 |
| Mega Turn | 6/45 | Sun 20:00 |
| Evening Turn | 5/39 | Daily 19:30 |
| Turbo Turn | 1–8 spots of 70, 15 drawn | Every 3 minutes |
| Midday 90 | Pick 2–5 of 90 | Daily 11:00 & 16:00 |
| Weekend Turn | 5/49 | Sat & Sun 18:00 |

## Casino and licensed provider games

`/casino` lists 25 **TBT Originals**: original 3-reel, 5-line demo slots (about 95% return to
player). They play with free demo credits, or with the simulated wallet when logged in.

To show a licensed provider's game instead, add an entry to `CASINO_GAMES` in
`src/lib/casino.ts` with:

- `image`: the provider's tile artwork (put the file in `public/providers/` and use `/providers/<file>`)
- `launchUrl`: the provider's game launch link

The tile then shows the provider artwork, and the game page loads the provider's game in a frame.
Licensed lottery draw games from a provider can be wired in the same way once their integration
details (game list, launch links or API) are available.

## Brand and colour

From the TBT Brand Guideline v1.0, plus a pop palette added on request:

- **Logo:** vector artwork extracted unedited from the guideline PDF, in `public/brand/`. Phones show the icon mark only in the header.
- **Colours:** tokens are in `src/app/globals.css`.
  - **TBT green** is used for the navigation bar (`.tbt-nav`), the footer (`.tbt-footer`, with warm sun and orange glows), the proof section, the wallet card and two games.
  - **Warm complements** cover everything else (no purple or blue anywhere): sun yellow for main actions, a warm charcoal (`night`) for dark panels, and sunset, coral, berry, crimson, amber, mustard and clay. Page headers use `.bg-pop-gradient` (charcoal with sunset, crimson and sun glows). Each game has its own palette in `PALETTES` in `src/lib/games.ts`.
  - Measured on ten desktop pages, green is 10–45% of the page area (32% on average), with 0% purple or blue.
- **Type:** Syne for headlines. **Instrument Sans stands in for Halyard Display** (a licensed Adobe font); swap `--font-sans` in `globals.css` once the licence is in place.
- **Patterns and motif:** dot-clover and inclined-ring patterns are in `src/components/brand/Patterns.tsx`. The receipt motif (“DRAW ID … VERIFIED”) is in `src/components/ui/Receipt.tsx`.
- **Imagery:** backgrounds, receipt, kiosk and poster photos in `public/brand/img/` are cropped from the guideline PDF's own artwork.
- **Game thumbnails:** Turn 5 Jackpot, Daily Turn, Lucky 90 and Quick Turn use the supplied artwork in `public/games/` (4:3, 1200×900) on the lottery lobby, home game cards and results cards. Other games show their drawn logo until they get artwork: add `<slug>.webp` and list it in `THUMBS` in `src/lib/games.ts`.
- **Hero banners:** the home carousel uses the supplied banner artwork in `public/brand/banners/`. Each banner has a wide desktop crop (`<name>.webp`, 2000×870) and a phone crop of the text side (`<name>-mobile.webp`, 1030×820). To add a banner, add both files and an entry to `slides` in `src/components/home/BannerCarousel.tsx`.

## Positioning: proof over persuasion

Following the TurnByTurn positioning deck ("Trust is the product. Hope is the reason." / "We Rise."):

- **Receipts:** every ticket shows a receipt ID, placed and draw timestamps, a draw ID, odds per line, payout status and a QR code. Players can share the receipt link on WhatsApp.
- **Verify** (`/verify`): look up any ticket ID or draw ID in the public archive.
- **Payout tracker:** withdrawals show Processing → Approved → Paid with timestamps and the time limit for payment.
- **Odds:** every prize table shows exact odds per line (calculated in `src/lib/games.ts`).
- **Where it went** (`/impact`): a monthly impact summary. It currently shows *sample* figures, clearly labelled as such.
- **Wording:** plain, calm UI copy ("Ticket saved. Next draw: 21:00. Verify with ticket ID…"). There's no "sure win" or hype, and responsible-play notes don't shame.

## Still needed before launch

- Real platform/API integration, payments, KYC and OTP SMS.
- Final game rules, prize tables and schedules.
- Audited monthly impact figures for `/impact`.
- Legal text reviewed by counsel. Bracketed placeholders (operator name, regulator, licence number, helplines) need filling in.
- Support phone/live chat details and social media links.
- Halyard Display web-font licence.
