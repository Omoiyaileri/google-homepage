# Turn By Turn — lottery website (demo)

A TurnByTurn-branded lottery site for Nigeria, rebuilt from scratch with the same
structure and features as a white-label lottery portal:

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

Sample games (all times WAT):

| Game | Format | Draws |
| --- | --- | --- |
| Turn 5 Jackpot | 5/49 + Turn Ball 1/10 | Wed & Sat 20:00 |
| Daily Turn | 5/36 | Daily 21:00 |
| Lucky 90 | Pick 2–5 of 90, all must play | Daily 13:00 & 19:00 |
| Quick Turn | 1–10 spots of 80, 20 drawn | Every 5 minutes |

## Brand

From the TBT Brand Guideline v1.0:

- **Logo:** vector artwork extracted unedited from the guideline PDF, in `public/brand/`. The header and footer use the reversed version on dark fields, dialogs use the primary version on white, and the favicon uses mono white on Green Core.
- **Colours:** tokens in `src/app/globals.css` follow the guideline's contrast matrix. Body text only uses Ink 900/700/600 or Green Deep. Green Core is never used for text. Amber and red appear only as status colours.
- **Type:** Syne for headlines. **Instrument Sans stands in for Halyard Display** (a licensed Adobe font); swap `--font-sans` in `globals.css` once the licence is in place.
- **Patterns and motif:** dot-clover and inclined-ring patterns are in `src/components/brand/Patterns.tsx`. The receipt motif (“DRAW ID … VERIFIED”) is in `src/components/ui/Receipt.tsx`.

## Still needed before launch

- Real platform/API integration, payments, KYC and OTP SMS.
- Final game rules, prize tables and schedules.
- Legal text reviewed by counsel. Bracketed placeholders (operator name, regulator, licence number, helplines) need filling in.
- Support phone/live chat details and social media links.
- Halyard Display web-font licence.
