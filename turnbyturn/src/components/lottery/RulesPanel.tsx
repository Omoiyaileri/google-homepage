import { prizeRows, type Game } from "@/lib/games";

export function RulesPanel({ game }: { game: Game }) {
  const rows = prizeRows(game);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl bg-white p-6 shadow-card" aria-labelledby={`rules-${game.slug}`}>
        <h3 id={`rules-${game.slug}`} className="text-xl">
          How to play {game.name}
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-700">
          {game.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ink-300/60 pt-4 text-sm">
          <div>
            <dt className="text-ink-600">Draws</dt>
            <dd className="font-semibold">{game.schedule.label}</dd>
          </div>
          <div>
            <dt className="text-ink-600">Stake per line</dt>
            <dd className="font-semibold">
              ₦{game.minStake.toLocaleString("en-NG")} – ₦{game.maxStake.toLocaleString("en-NG")}
            </dd>
          </div>
        </dl>
      </section>
      <section className="overflow-hidden rounded-2xl bg-white shadow-card" aria-labelledby={`prizes-${game.slug}`}>
        <h3 id={`prizes-${game.slug}`} className="px-6 pt-6 text-xl">
          Prize table
        </h3>
        <p className="px-6 pt-1 text-sm text-ink-600">Prizes are your stake per line multiplied by the figure shown. Odds are exact, per line.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper text-ink-700">
              <tr>
                <th scope="col" className="px-6 py-2.5 font-semibold">
                  Match
                </th>
                <th scope="col" className="px-6 py-2.5 font-semibold">
                  Prize
                </th>
                <th scope="col" className="px-6 py-2.5 font-semibold">
                  Odds per line
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.match} className="border-t border-ink-300/50">
                  <th scope="row" className="px-6 py-2.5 font-medium">
                    {r.match}
                  </th>
                  <td className="px-6 py-2.5 font-mono">{r.prize}</td>
                  <td className="whitespace-nowrap px-6 py-2.5 font-mono">{r.odds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 text-xs text-ink-600">Sample prize table for the demo. Final prize structures follow the approved game rules.</p>
      </section>
    </div>
  );
}
