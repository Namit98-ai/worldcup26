import Image from "next/image";
import { notFound } from "next/navigation";
import MatchRow from "@/components/MatchRow";
import { getTeamMatches, getTeams } from "@/lib/football-api";
import { sortByDate } from "@/lib/format";

export const revalidate = 300;
export const dynamic = "force-dynamic";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const teamId = Number(id);
  if (Number.isNaN(teamId)) notFound();

  let teams: Awaited<ReturnType<typeof getTeams>> = [];
  let matches: Awaited<ReturnType<typeof getTeamMatches>> = [];
  let error: string | null = null;
  try {
    [teams, matches] = await Promise.all([getTeams(), getTeamMatches(teamId)]);
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const team = teams.find((t) => t.id === teamId);
  if (!team && !error) notFound();

  const sorted = sortByDate(matches);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-4 mb-8">
        {team?.crest && (
          <Image src={team.crest} alt="" width={48} height={48} unoptimized />
        )}
        <div>
          <h1 className="font-mono text-2xl font-bold">{team?.name ?? "Team"}</h1>
          <p className="text-sm text-[var(--board-muted)]">{team?.tla}</p>
        </div>
      </div>

      {error && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load this team&apos;s matches ({error}).
        </div>
      )}

      <h2 className="font-mono text-xs tracking-[0.2em] text-[var(--board-muted)] mb-2">
        TOURNAMENT MATCHES
      </h2>
      <div className="rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] divide-y divide-[var(--board-border)] overflow-hidden">
        {sorted.map((m) => (
          <MatchRow key={m.id} match={m} />
        ))}
        {sorted.length === 0 && !error && (
          <div className="px-4 py-6 text-sm text-[var(--board-muted)] text-center">
            No fixtures found for this team yet.
          </div>
        )}
      </div>
    </div>
  );
}
