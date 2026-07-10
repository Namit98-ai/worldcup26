import Image from "next/image";
import Link from "next/link";
import type { Match } from "@/lib/football-api";
import { formatKickoff, isLive, scoreLabel, stageLabel, statusLabel } from "@/lib/format";

function TeamCell({ team, align }: { team: Match["homeTeam"]; align: "left" | "right" }) {
  return (
    <div
      className={`flex items-center gap-2 min-w-0 ${
        align === "right" ? "flex-row-reverse text-right" : ""
      }`}
    >
      {team.crest ? (
        <Image
          src={team.crest}
          alt=""
          width={20}
          height={20}
          className="shrink-0 object-contain"
          unoptimized
        />
      ) : (
        <span className="w-5 h-5 shrink-0 rounded-full bg-[var(--board-panel-raised)]" />
      )}
      <span className="truncate text-sm sm:text-base">{team.shortName || team.name}</span>
    </div>
  );
}

export default function MatchRow({ match }: { match: Match }) {
  const { date, time } = formatKickoff(match.utcDate);
  const live = isLive(match);

  return (
    <Link
      href={`/matches#m${match.id}`}
      className="grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 hover:bg-[var(--board-panel-raised)] transition-colors group"
    >
      <div className="font-mono text-xs text-[var(--board-muted)] w-16 sm:w-20 leading-tight">
        <div>{date}</div>
        <div>{time}</div>
      </div>
      <TeamCell team={match.homeTeam} align="left" />
      <div
        className={`font-mono font-bold text-base sm:text-lg tabular-nums px-2 py-0.5 rounded ${
          live
            ? "text-[var(--board-bg)] bg-[var(--board-teal)]"
            : "text-[var(--board-amber)]"
        }`}
      >
        {scoreLabel(match)}
      </div>
      <TeamCell team={match.awayTeam} align="right" />
      <div className="hidden sm:flex flex-col items-end gap-0.5 w-24">
        <span className="text-[10px] uppercase tracking-wide text-[var(--board-muted)]">
          {stageLabel(match)}
        </span>
        <span
          className={`text-[10px] uppercase tracking-wide font-semibold ${
            live ? "text-[var(--board-teal)]" : "text-[var(--board-muted)]"
          }`}
        >
          {statusLabel(match)}
        </span>
      </div>
    </Link>
  );
}
