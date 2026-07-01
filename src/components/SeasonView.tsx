import type { Season } from "@prisma/client";
import { getSeasonStandings } from "@/lib/standings";
import { StandingsTable } from "@/components/StandingsTable";
import { AwardCard } from "@/components/AwardCard";
import { SeasonBadge } from "@/components/SeasonBadge";

export async function SeasonView({ season }: { season: Season }) {
  const standings = await getSeasonStandings(season.id);

  if (season.status === "UPCOMING" && standings.every((r) => r.matches === 0)) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
        <p className="text-sm uppercase tracking-wide text-slate-400 mb-2">Sezon Yakında Başlıyor</p>
        <h2 className="text-2xl font-bold text-slate-900">{season.name}</h2>
        {season.startDate && (
          <p className="mt-2 text-slate-500">
            Başlangıç: {new Date(season.startDate).toLocaleDateString("tr-TR")}
          </p>
        )}
        <p className="mt-4 text-slate-500">İlk hafta oynanınca puan durumu burada görünecek.</p>
      </div>
    );
  }

  const topScorers = [...standings]
    .filter((r) => r.goals > 0)
    .sort((a, b) => b.goals - a.goals)
    .map((r) => ({ playerId: r.playerId, displayName: r.displayName, photoUrl: r.photoUrl, value: r.goals }));

  const topMotm = [...standings]
    .filter((r) => r.motmCount > 0)
    .sort((a, b) => b.motmCount - a.motmCount)
    .map((r) => ({ playerId: r.playerId, displayName: r.displayName, photoUrl: r.photoUrl, value: r.motmCount }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-2xl font-bold text-slate-900">{season.name}</h2>
        <SeasonBadge status={season.status} />
      </div>

      <StandingsTable rows={standings} />

      <div className="grid gap-4 sm:grid-cols-2">
        <AwardCard title="Gol Kralı" entries={topScorers} suffix="gol" />
        <AwardCard title="Maçın Oyuncusu" entries={topMotm} suffix="kez" />
      </div>
    </div>
  );
}
