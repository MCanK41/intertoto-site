import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MatchForm } from "@/components/admin/MatchForm";
import { updateMatchAction } from "@/lib/match-actions";

export default async function EditMatchPage({
  params,
}: {
  params: Promise<{ id: string; matchId: string }>;
}) {
  const { id, matchId } = await params;
  const [season, match, activePlayers] = await Promise.all([
    prisma.season.findUnique({ where: { id } }),
    prisma.match.findUnique({ where: { id: matchId }, include: { matchPlayerStats: true } }),
    prisma.player.findMany({ where: { isActive: true }, orderBy: { displayName: "asc" } }),
  ]);

  if (!season || !match) notFound();

  const rosterByPlayer = new Map(
    match.matchPlayerStats.map((s) => [s.playerId, { team: s.team, goals: s.goals, assists: s.assists, isMotm: s.isMotm }])
  );

  // Include any player who already has a roster row in this match even if
  // they've since been deactivated, so editing an old week doesn't silently
  // drop their stats from the form.
  const rosterPlayerIds = new Set(rosterByPlayer.keys());
  const extraPlayers = rosterPlayerIds.size
    ? await prisma.player.findMany({
        where: { id: { in: Array.from(rosterPlayerIds) }, isActive: false },
      })
    : [];

  const players = [...activePlayers, ...extraPlayers].sort((a, b) => a.displayName.localeCompare(b.displayName, "tr"));

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold">
        {season.name} — {match.weekNumber}. Hafta
      </h1>
      <MatchForm
        seasonId={id}
        players={players}
        matchId={match.id}
        action={updateMatchAction}
        defaultValues={{
          weekNumber: match.weekNumber,
          playedOn: match.playedOn.toISOString().slice(0, 10),
          teamAName: match.teamAName,
          teamBName: match.teamBName,
          scoreA: match.scoreA,
          scoreB: match.scoreB,
          rosterByPlayer,
        }}
      />
    </div>
  );
}
