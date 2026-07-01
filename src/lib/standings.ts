import { prisma } from "@/lib/prisma";
import type { Season } from "@prisma/client";

export interface StandingRow {
  playerId: string;
  displayName: string;
  photoUrl: string | null;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalAverage: number;
  goals: number;
  assists: number;
  motmCount: number;
}

function sortStandings(rows: StandingRow[]): StandingRow[] {
  return [...rows].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalAverage - a.goalAverage ||
      b.goals - a.goals ||
      a.displayName.localeCompare(b.displayName, "tr")
  );
}

// Returns the same shaped standings table regardless of whether the season's
// numbers are hand-entered final totals (ARCHIVED_FINAL) or computed live
// from Match rows (LIVE). The public standings page and both award widgets
// all read from this one function so they can never disagree with each other.
export async function getSeasonStandings(seasonId: string): Promise<StandingRow[]> {
  const season = await prisma.season.findUnique({ where: { id: seasonId } });
  if (!season) return [];

  if (season.mode === "ARCHIVED_FINAL") {
    const stats = await prisma.seasonPlayerStat.findMany({
      where: { seasonId },
      include: { player: true },
    });

    return sortStandings(
      stats.map((s) => ({
        playerId: s.playerId,
        displayName: s.player.displayName,
        photoUrl: s.player.photoUrl,
        matches: s.matches,
        wins: s.wins,
        draws: s.draws,
        losses: s.losses,
        points: s.points,
        goalAverage: s.goalAverage,
        goals: s.goals,
        assists: s.assists,
        motmCount: s.motmCount,
      }))
    );
  }

  const matches = await prisma.match.findMany({
    where: { seasonId },
    include: { matchPlayerStats: { include: { player: true } } },
  });

  const rowsByPlayer = new Map<string, StandingRow>();

  for (const match of matches) {
    for (const mps of match.matchPlayerStats) {
      const teamScore = mps.team === "A" ? match.scoreA : match.scoreB;
      const opponentScore = mps.team === "A" ? match.scoreB : match.scoreA;

      const row =
        rowsByPlayer.get(mps.playerId) ??
        ({
          playerId: mps.playerId,
          displayName: mps.player.displayName,
          photoUrl: mps.player.photoUrl,
          matches: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          points: 0,
          goalAverage: 0,
          goals: 0,
          assists: 0,
          motmCount: 0,
        } satisfies StandingRow);

      row.matches += 1;
      row.goalAverage += teamScore - opponentScore;
      row.goals += mps.goals;
      row.assists += mps.assists;
      row.motmCount += mps.isMotm ? 1 : 0;

      if (teamScore > opponentScore) {
        row.wins += 1;
        row.points += 3;
      } else if (teamScore === opponentScore) {
        row.draws += 1;
        row.points += 1;
      } else {
        row.losses += 1;
      }

      rowsByPlayer.set(mps.playerId, row);
    }
  }

  return sortStandings(Array.from(rowsByPlayer.values()));
}

export async function getAllSeasons(): Promise<Season[]> {
  return prisma.season.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getCurrentSeason(): Promise<Season | null> {
  return prisma.season.findFirst({ where: { isCurrent: true } });
}

export async function getSeasonBySlug(slug: string): Promise<Season | null> {
  return prisma.season.findUnique({ where: { slug } });
}

export interface PlayerCareerSeasonRow extends StandingRow {
  season: Season;
}

export async function getPlayerCareerStats(playerId: string) {
  const seasons = await getAllSeasons();
  const perSeason: PlayerCareerSeasonRow[] = [];

  for (const season of seasons) {
    const standings = await getSeasonStandings(season.id);
    const row = standings.find((r) => r.playerId === playerId);
    if (row) {
      perSeason.push({ ...row, season });
    }
  }

  const totals = perSeason.reduce(
    (acc, row) => ({
      matches: acc.matches + row.matches,
      wins: acc.wins + row.wins,
      draws: acc.draws + row.draws,
      losses: acc.losses + row.losses,
      points: acc.points + row.points,
      goals: acc.goals + row.goals,
      assists: acc.assists + row.assists,
      motmCount: acc.motmCount + row.motmCount,
    }),
    { matches: 0, wins: 0, draws: 0, losses: 0, points: 0, goals: 0, assists: 0, motmCount: 0 }
  );

  return { perSeason, totals };
}
