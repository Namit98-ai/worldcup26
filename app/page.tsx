import Link from "next/link";
import MatchRow from "@/components/MatchRow";
import { getMatches } from "@/lib/football-api";
import { isFinished, isLive, isUpcoming, sortByDate } from "@/lib/format";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let matches: Awaited<ReturnType<typeof getMatches>> = [];
  let error: string | null = null;
  try {
    matches = await getMatches();
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const live = sortByDate(matches.filter(isLive));
  const upcoming = sortByDate(matches.filter(isUpcoming)).slice(0, 8);
  const recent = sortByDate(matches.filter(isFinished)).reverse().slice(0, 8);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <section className="mb-14">
        <p className="font-mono text-xs tracking-[0.2em] text-[var(--board-amber)] mb-3">
          UNITED STATES · MEXICO · CANADA
        </p>
        <h1 className="text-4xl sm:text-6xl font-bold font-mono tracking-tight leading-[1.05] mb-4">
          Departures for
          <br />
          the World Cup.
        </h1>
        <p className="text-[var(--board-muted)] max-w-xl text-sm sm:text-base">
          Every fixture, group table and squad for the 2026 FIFA World Cup, laid
          out like the board at the gate — because this tournament is one long
          itinerary across a continent.
        </p>
      </section>

      {error && (
        <div className="mb-10 border border-[var(--board-red)]/40 bg-[var(--board-red)]/10 text-sm rounded p-4">
          Couldn&apos;t load live data right now ({error}). The football-data.org
          API may be rate-limited or the key may be missing — check back shortly.
        </div>
      )}

      {live.length > 0 && (
        <Board title="LIVE NOW" accent="teal">
          {live.map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </Board>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        <Board title="NEXT DEPARTURES" accent="amber">
          {upcoming.length === 0 && <Empty text="No upcoming fixtures scheduled." />}
          {upcoming.map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </Board>
        <Board title="RECENTLY ARRIVED" accent="muted">
          {recent.length === 0 && <Empty text="No results yet." />}
          {recent.map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </Board>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/matches"
          className="font-mono text-sm px-4 py-2 rounded border border-[var(--board-border)] hover:border-[var(--board-amber)] hover:text-[var(--board-amber)] transition-colors"
        >
          Full fixture list →
        </Link>
        <Link
          href="/standings"
          className="font-mono text-sm px-4 py-2 rounded border border-[var(--board-border)] hover:border-[var(--board-amber)] hover:text-[var(--board-amber)] transition-colors"
        >
          Group standings →
        </Link>
      </div>
    </div>
  );
}

function Board({
  title,
  accent,
  children,
}: {
  title: string;
  accent: "amber" | "teal" | "muted";
  children: React.ReactNode;
}) {
  const accentColor =
    accent === "amber"
      ? "var(--board-amber)"
      : accent === "teal"
      ? "var(--board-teal)"
      : "var(--board-muted)";
  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <h2 className="font-mono text-xs tracking-[0.2em] text-[var(--board-muted)]">
          {title}
        </h2>
      </div>
      <div className="rounded-lg border border-[var(--board-border)] bg-[var(--board-panel)] divide-y divide-[var(--board-border)] overflow-hidden">
        {children}
      </div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="px-4 py-6 text-sm text-[var(--board-muted)] text-center">
      {text}
    </div>
  );
}
