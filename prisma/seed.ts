import { PrismaClient, SeasonMode, SeasonStatus } from "@prisma/client";

const prisma = new PrismaClient();

// "İntertoto Super Liuge 25-26" final recap, reconciled to one canonical name
// per person (the award section referred to some players by a different
// short name, e.g. "M. Talha" / "E. Yılmaz" -> mapped to the same person as
// "M.Şaşmaz" / "Enes Y." below). No per-match breakdown exists for this
// season, only these final totals, so they're entered directly rather than
// derived from Match rows.
//
// Note: the original recap jumps from rank 9 straight to rank 11 (no rank 10
// was given) and never listed assists for anyone, so assists are seeded as 0
// and can be corrected later from the admin panel if the numbers turn up.
const archivedSeasonStats = [
  { displayName: "Salih T.G.", matches: 7, wins: 6, draws: 1, losses: 0, points: 19, goalAverage: 17, goals: 1, motmCount: 0 },
  { displayName: "Ç. Kestem", matches: 7, wins: 5, draws: 1, losses: 1, points: 16, goalAverage: 15, goals: 2, motmCount: 0 },
  { displayName: "Mehmet Talha Şaşmaz", matches: 7, wins: 4, draws: 1, losses: 2, points: 13, goalAverage: 4, goals: 7, motmCount: 2 },
  { displayName: "M. Ali", matches: 7, wins: 3, draws: 1, losses: 3, points: 10, goalAverage: 3, goals: 4, motmCount: 1 },
  { displayName: "Çağlar I.", matches: 7, wins: 3, draws: 1, losses: 3, points: 10, goalAverage: 1, goals: 6, motmCount: 1 },
  { displayName: "Enes Y.", matches: 7, wins: 3, draws: 1, losses: 3, points: 10, goalAverage: 1, goals: 2, motmCount: 1 },
  { displayName: "Nebi", matches: 4, wins: 2, draws: 1, losses: 1, points: 7, goalAverage: 3, goals: 1, motmCount: 0 },
  { displayName: "M.Can", matches: 7, wins: 2, draws: 1, losses: 4, points: 7, goalAverage: -5, goals: 7, motmCount: 1 },
  { displayName: "Furkan B.", matches: 7, wins: 2, draws: 1, losses: 4, points: 7, goalAverage: -7, goals: 2, motmCount: 1 },
  { displayName: "Rabia T.", matches: 2, wins: 2, draws: 0, losses: 0, points: 6, goalAverage: 5, goals: 0, motmCount: 0 },
  { displayName: "Kaan Ü.", matches: 7, wins: 1, draws: 1, losses: 5, points: 4, goalAverage: -11, goals: 0, motmCount: 0 },
  { displayName: "Ömer K.", matches: 2, wins: 0, draws: 1, losses: 1, points: 1, goalAverage: -5, goals: 0, motmCount: 0 },
  { displayName: "Erin A.", matches: 2, wins: 0, draws: 0, losses: 2, points: 0, goalAverage: -5, goals: 0, motmCount: 0 },
];

async function main() {
  const archivedSeason = await prisma.season.upsert({
    where: { slug: "25-26" },
    update: {},
    create: {
      name: "İntertoto Super Liuge 25-26",
      slug: "25-26",
      mode: SeasonMode.ARCHIVED_FINAL,
      status: SeasonStatus.COMPLETED,
      isCurrent: false,
    },
  });

  for (const row of archivedSeasonStats) {
    const player = await prisma.player.upsert({
      where: { displayName: row.displayName },
      update: {},
      create: { displayName: row.displayName },
    });

    await prisma.seasonPlayerStat.upsert({
      where: { seasonId_playerId: { seasonId: archivedSeason.id, playerId: player.id } },
      update: {
        matches: row.matches,
        wins: row.wins,
        draws: row.draws,
        losses: row.losses,
        points: row.points,
        goalAverage: row.goalAverage,
        goals: row.goals,
        assists: 0,
        motmCount: row.motmCount,
      },
      create: {
        seasonId: archivedSeason.id,
        playerId: player.id,
        matches: row.matches,
        wins: row.wins,
        draws: row.draws,
        losses: row.losses,
        points: row.points,
        goalAverage: row.goalAverage,
        goals: row.goals,
        assists: 0,
        motmCount: row.motmCount,
      },
    });
  }

  // Make sure no other season is marked current before activating the new one.
  await prisma.season.updateMany({ where: { isCurrent: true }, data: { isCurrent: false } });

  await prisma.season.upsert({
    where: { slug: "mehmet-talha-sasmaz-sezonu" },
    update: { isCurrent: true },
    create: {
      name: "Mehmet Talha Şaşmaz Sezonu",
      slug: "mehmet-talha-sasmaz-sezonu",
      mode: SeasonMode.LIVE,
      status: SeasonStatus.UPCOMING,
      isCurrent: true,
    },
  });

  console.log("Seed tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
