/**
 * Third-party integration slots.
 *
 * NPFL sportsbook: set NEXT_PUBLIC_SPORTSBOOK_URL to the licensed sportsbook provider's
 * player-facing URL (the provider supplies it, usually with a session token appended for
 * logged-in players). When set, /npfl embeds it in a full-width frame, the same way white-label
 * platforms embed their game providers. When unset, /npfl shows the "coming soon" waitlist.
 */
export const SPORTSBOOK_URL = process.env.NEXT_PUBLIC_SPORTSBOOK_URL ?? "";
