const BASE_URL = "https://api.football-data.org/v4";
const COMPETITION = "WC";

function apiKey(): string {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) throw new Error("FOOTBALL_DATA_API_KEY is not set");
  return key;
}

export type Team = {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
};

export type Score = {
  winner: string | null;
  duration: string;
  fullTime: { home: number | null; away: number | null };
  halfTime: { home: number | null; away: number | null };
};

export type Match = {
  id: number;
  utcDate: string;
  status: "SCHEDULED" | "TIMED" | "IN_PLAY" | "PAUSED" | "FINISHED" | "SUSPENDED" | "POSTPONED" | "CANCELLED" | "AWARDED";
  matchday: number;
  stage: string;
  group: string | null;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  venue?: string;
  referees?: { id: number; name: string; role: string }[];
};

export type StandingsTable = {
  stage: string;
  type: string;
  group: string | null;
  table: {
    position: number;
    team: Team;
    playedGames: number;
    won: number;
    draw: number;
    lost: number;
    points: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
  }[];
}[];

async function fdFetch<T>(path: string, revalidateSeconds: number): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "X-Auth-Token": apiKey() },
    next: { revalidate: revalidateSeconds },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`football-data.org ${path} failed: ${res.status} ${body}`);
  }
  return res.json() as Promise<T>;
}

export async function getMatches(): Promise<Match[]> {
  const data = await fdFetch<{ matches: Match[] }>(`/competitions/${COMPETITION}/matches`, 60);
  return data.matches;
}

export async function getStandings(): Promise<StandingsTable> {
  const data = await fdFetch<{ standings: StandingsTable }>(`/competitions/${COMPETITION}/standings`, 300);
  return data.standings;
}

export async function getTeams(): Promise<Team[]> {
  const data = await fdFetch<{ teams: Team[] }>(`/competitions/${COMPETITION}/teams`, 3600);
  return data.teams;
}

export async function getTeamMatches(teamId: number): Promise<Match[]> {
  const data = await fdFetch<{ matches: Match[] }>(`/teams/${teamId}/matches?competitions=${COMPETITION}`, 300);
  return data.matches;
}
