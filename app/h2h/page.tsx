import Image from "next/image";
import { getTeamMatches, getTeams } from "@/lib/football-api";
import { isFinished, sortByDate } from "@/lib/format";
import MatchRow from "@/components/MatchRow";

export const revalidate = 300;
export const dynamic = "force-dynamic";

export default async function H2HPage({
  searchParams,
}: {
  searchParams: Promise<{ home?: string; away?: string }>;
}) {
  const { home, away } = await searchParams;
  let teams: Awaited<ReturnType<typeof getTeams>> = [];
  let error: string | null = null;
  try {
    teams = await getTeams();
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }
  const sortedTeams = [...teams].sort((a, b) => a.name.localeCompare(b.name));

  const homeId = home ? Number(home) : undefined;
  const awayId = away ? Number(away) : undefined;

  let meetings: Awaited<ReturnType<typeof getTeamMatches>> = [];
  let h2hError: string | null = null;
  if (homeId && awayId && homeId !== awayId) {
    try {
      const homeMatches = await getTeamMatches(homeId);
      meetings = homeMatches.filter(
        (m) => m.homeTeam.id === awayId || m.awayTeam.id === awayId
      );
    } catch (e) {
      h2hError = e instanceof Error ? e.message : "Unknown error";
    }
  }

  const finished = meetings.filter(isFinished);
  const homeTeam = sortedTeams.find((t) => t.id === homeId);
  const awayTeam = sortedTeams.find((t) => t.id === awayId);

  let homeWins = 0;
  let awayWins = 0;
  let draws = 0;
  for (const m of finished) {
    const hf = m.score.fullTime.home ?? 0;
    const af = m.score.fullTime.away ?? 0;
    const homeIsThisHome = m.homeTeam.id === homeId;
    const thisHomeGoals = homeIsThisHome ? hf : af;
    const thisAwayGoals = homeIsThisHome ? af : hf;
    if (thisHomeGoals > thisAwayGoals) homeWins++;
    else if (thisHomeGoals < thisAwayGoals) awayWins++;
    else draws++;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-mono text-2xl font-bold mb-1">Head-to-head</h1>
      <p className="text-sm text-[var(--board-muted)] mb-8">
        Pick two nations to see every meeting on record for this tournament
        (qualifiers and past friendlies aren&apos;t in football-data.org&apos;s
        free tier, so this covers World Cup 2026 fixtures only).
      </p>

      {error && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load teams ({error}).
        </div>
      )}

      <form className="grid grid-cols-2 gap-4 mb-10">
        <label className="block">
          <span className="block text-xs font-mono text-[var(--board-muted)] mb-1">HOME</span>
          <select
            name="home"
            defaultValue={home ?? ""}
            className="w-full rounded border border-[var(--board-border)] bg-[var(--board-panel)] px-3 py-2 text-sm"
          >
            <option value="" disabled>
              Select team
            </option>
            {sortedTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-mono text-[var(--board-muted)] mb-1">AWAY</span>
          <select
            name="away"
            defaultValue={away ?? ""}
            className="w-full rounded border border-[var(--board-border)] bg-[var(--board-panel)] px-3 py-2 text-sm"
          >
            <option value="" disabled>
              Select team
            </option>
            {sortedTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="col-span-2 font-mono text-sm px-4 py-2 rounded border border-[var(--board-amber)] text-[var(--board-amber)] hover:bg-[var(--board-amber)] hover:text-[var(--board-bg)] transition-colors"
        >
          Compare
        </button>
      </form>

      {homeId && awayId && homeId === awayId && (
        <p className="text-sm text-[var(--board-muted)]">Pick two different teams.</p>
      )}

      {h2hError && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load meetings ({h2hError}).
        </div>
      )}

      {homeTeam && awayTeam && homeId !== awayId && (
        <>
          <div className="grid grid-cols-3 text-center mb-8 rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] py-4">
            <Stat label={homeTeam.shortName || homeTeam.name} value={homeWins} crest={homeTeam.crest} />
            <Stat label="Draws" value={draws} />
            <Stat label={awayTeam.shortName || awayTeam.name} value={awayWins} crest={awayTeam.crest} />
          </div>

          <h2 className="font-mono text-xs tracking-[0.2em] text-[var(--board-muted)] mb-2">
            ALL MEETINGS
          </h2>
          <div className="rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] divide-y divide-[var(--board-border)] overflow-hidden">
            {sortByDate(meetings).map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
            {meetings.length === 0 && !h2hError && (
              <div className="px-4 py-6 text-sm text-[var(--board-muted)] text-center">
                No meetings found at this tournament.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, crest }: { label: string; value: number; crest?: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {crest && <Image src={crest} alt="" width={24} height={24} unoptimized />}
      <span className="font-mono text-2xl font-bold text-[var(--board-amber)]">{value}</span>
      <span className="text-xs text-[var(--board-muted)] truncate max-w-[8rem]">{label}</span>
    </div>
  );
}
