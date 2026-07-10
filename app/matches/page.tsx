import MatchRow from "@/components/MatchRow";
import { getMatches } from "@/lib/football-api";
import { sortByDate } from "@/lib/format";
import Link from "next/link";

export const revalidate = 60;
export const dynamic = "force-dynamic";

const STAGE_FILTERS = [
  { key: "all", label: "All stages" },
  { key: "GROUP_STAGE", label: "Group stage" },
  { key: "ROUND_OF_32", label: "Round of 32" },
  { key: "ROUND_OF_16", label: "Round of 16" },
  { key: "QUARTER_FINALS", label: "Quarter-finals" },
  { key: "SEMI_FINALS", label: "Semi-finals" },
  { key: "FINAL", label: "Final" },
];

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  const { stage = "all" } = await searchParams;
  let matches: Awaited<ReturnType<typeof getMatches>> = [];
  let error: string | null = null;
  try {
    matches = await getMatches();
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const filtered = stage === "all" ? matches : matches.filter((m) => m.stage === stage);
  const sorted = sortByDate(filtered);

  const byDate = new Map<string, typeof sorted>();
  for (const m of sorted) {
    const key = new Date(m.utcDate).toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key)!.push(m);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-mono text-2xl font-bold mb-1">Fixture list</h1>
      <p className="text-sm text-[var(--board-muted)] mb-6">
        All times shown in Nepal Time (NPT).
      </p>

      {error && (
        <div className="mb-8 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load fixtures ({error}).
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-8">
        {STAGE_FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/matches" : `/matches?stage=${f.key}`}
            className={`font-mono text-xs px-3 py-1.5 rounded-full border transition-colors ${
              stage === f.key
                ? "border-[var(--board-amber)] text-[var(--board-amber)]"
                : "border-[var(--board-border)] text-[var(--board-muted)] hover:text-[var(--board-text)]"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {[...byDate.entries()].map(([date, dayMatches]) => (
        <section key={date} className="mb-8" id={`m${dayMatches[0].id}`}>
          <h3 className="font-mono text-xs tracking-[0.2em] text-[var(--board-muted)] mb-2">
            {new Date(date).toLocaleDateString("en-GB", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </h3>
          <div className="rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] divide-y divide-[var(--board-border)] overflow-hidden">
            {dayMatches.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </section>
      ))}

      {byDate.size === 0 && !error && (
        <p className="text-sm text-[var(--board-muted)]">No fixtures match this filter.</p>
      )}
    </div>
  );
}
