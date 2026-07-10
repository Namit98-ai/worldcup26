import type { Match } from "./football-api";

export function isLive(m: Match) {
  return m.status === "IN_PLAY" || m.status === "PAUSED";
}

export function isFinished(m: Match) {
  return m.status === "FINISHED" || m.status === "AWARDED";
}

export function isUpcoming(m: Match) {
  return m.status === "SCHEDULED" || m.status === "TIMED" || m.status === "POSTPONED" || m.status === "SUSPENDED";
}

export function statusLabel(m: Match): string {
  switch (m.status) {
    case "IN_PLAY":
      return "LIVE";
    case "PAUSED":
      return "HALF-TIME";
    case "FINISHED":
      return "FULL-TIME";
    case "AWARDED":
      return "AWARDED";
    case "POSTPONED":
      return "POSTPONED";
    case "SUSPENDED":
      return "SUSPENDED";
    case "CANCELLED":
      return "CANCELLED";
    default:
      return "SCHEDULED";
  }
}

export function scoreLabel(m: Match): string {
  const { home, away } = m.score.fullTime;
  if (home === null || away === null) return "V";
  return `${home}-${away}`;
}

export function stageLabel(m: Match): string {
  if (m.group) return m.group.replace("GROUP_", "Group ");
  return m.stage
    .split("_")
    .map((w) => w[0] + w.slice(1).toLowerCase())
    .join(" ");
}

export function formatKickoff(utcDate: string): { date: string; time: string } {
  const d = new Date(utcDate);
  const date = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Kathmandu",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kathmandu",
    hour12: false,
  });
  return { date, time: `${time} NPT` };
}

export function sortByDate(matches: Match[]): Match[] {
  return [...matches].sort(
    (a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime()
  );
}
