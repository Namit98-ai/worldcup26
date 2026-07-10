import Image from "next/image";
import Link from "next/link";
import { getTeams } from "@/lib/football-api";

export const revalidate = 3600;
export const dynamic = "force-dynamic";

export default async function TeamsPage() {
  let teams: Awaited<ReturnType<typeof getTeams>> = [];
  let error: string | null = null;
  try {
    teams = await getTeams();
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const sorted = [...teams].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-mono text-2xl font-bold mb-1">Teams</h1>
      <p className="text-sm text-[var(--board-muted)] mb-8">
        {sorted.length > 0 ? `${sorted.length} nations at this tournament.` : "Squad list."}
      </p>

      {error && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load teams ({error}).
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {sorted.map((team) => (
          <Link
            key={team.id}
            href={`/teams/${team.id}`}
            className="flex items-center gap-3 rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] px-4 py-3 hover:border-[var(--board-amber)] transition-colors"
          >
            {team.crest ? (
              <Image src={team.crest} alt="" width={28} height={28} unoptimized className="shrink-0" />
            ) : (
              <span className="w-7 h-7 rounded-full bg-[var(--board-panel-raised)] shrink-0" />
            )}
            <span className="text-sm truncate">{team.shortName || team.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
