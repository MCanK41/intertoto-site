import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MatchForm } from "@/components/admin/MatchForm";
import { createMatchAction } from "@/lib/match-actions";

export default async function NewMatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const season = await prisma.season.findUnique({ where: { id } });
  if (!season) notFound();

  const [players, lastMatch] = await Promise.all([
    prisma.player.findMany({ where: { isActive: true }, orderBy: { displayName: "asc" } }),
    prisma.match.findFirst({ where: { seasonId: id }, orderBy: { weekNumber: "desc" } }),
  ]);

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold">{season.name} — Yeni Hafta</h1>
      <MatchForm
        seasonId={id}
        players={players}
        action={createMatchAction}
        defaultValues={{
          weekNumber: (lastMatch?.weekNumber ?? 0) + 1,
          playedOn: new Date().toISOString().slice(0, 10),
          teamAName: "A Takımı",
          teamBName: "B Takımı",
          scoreA: 0,
          scoreB: 0,
          rosterByPlayer: new Map(),
        }}
      />
    </div>
  );
}
