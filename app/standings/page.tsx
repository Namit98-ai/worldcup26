import Image from "next/image";
import { getStandings } from "@/lib/football-api";

export const revalidate = 300;
export const dynamic = "force-dynamic";

export default async function StandingsPage() {
  let standings: Awaited<ReturnType<typeof getStandings>> = [];
  let error: string | null = null;
  try {
    standings = await getStandings();
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const groups = standings.filter((s) => s.type === "TOTAL" && s.group);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-mono text-2xl font-bold mb-1">Group standings</h1>
      <p className="text-sm text-[var(--board-muted)] mb-8">
        Pld / W / D / L / GD / Pts. Top two in each group advance.
      </p>

      {error && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load standings ({error}). Group tables publish once the
          tournament&apos;s group stage is underway.
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {groups.map((g) => (
          <div
            key={g.group}
            className="rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] overflow-hidden"
          >
            <div className="px-4 py-2 border-b border-[var(--board-border)] font-mono text-xs tracking-[0.2em] text-[var(--board-amber)]">
              {g.group?.replace("GROUP_", "GROUP ")}
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--board-muted)] text-xs">
                  <th className="text-left font-normal py-1.5 pl-4">Team</th>
                  <th className="font-normal w-8">P</th>
                  <th className="font-normal w-8">W</th>
                  <th className="font-normal w-8">D</th>
                  <th className="font-normal w-8">L</th>
                  <th className="font-normal w-10">GD</th>
                  <th className="font-normal w-10 pr-4">Pts</th>
                </tr>
              </thead>
              <tbody>
                {g.table.map((row, i) => (
                  <tr
                    key={row.team.id}
                    className={
                      i < 2
                        ? "bg-[var(--board-teal)]/10"
                        : ""
                    }
                  >
                    <td className="py-1.5 pl-4 flex items-center gap-2 min-w-0">
                      {row.team.crest ? (
                        <Image
                          src={row.team.crest}
                          alt=""
                          width={16}
                          height={16}
                          unoptimized
                          className="shrink-0"
                        />
                      ) : (
                        <span className="w-4 h-4 rounded-full bg-[var(--board-panel-raised)] shrink-0" />
                      )}
                      <span className="truncate">{row.team.shortName || row.team.name}</span>
                    </td>
                    <td className="text-center font-mono">{row.playedGames}</td>
                    <td className="text-center font-mono">{row.won}</td>
                    <td className="text-center font-mono">{row.draw}</td>
                    <td className="text-center font-mono">{row.lost}</td>
                    <td className="text-center font-mono">
                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                    </td>
                    <td className="text-center font-mono font-bold pr-4 text-[var(--board-amber)]">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {groups.length === 0 && !error && (
        <p className="text-sm text-[var(--board-muted)]">
          Standings aren&apos;t published yet for this stage.
        </p>
      )}
    </div>
  );
}
