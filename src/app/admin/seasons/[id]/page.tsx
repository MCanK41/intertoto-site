import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SeasonBadge } from "@/components/SeasonBadge";
import {
  updateSeasonStatusAction,
  setCurrentSeasonAction,
  upsertSeasonPlayerStatAction,
  deleteSeasonPlayerStatAction,
} from "@/lib/season-actions";
import { deleteMatchAction } from "@/lib/match-actions";

export const dynamic = "force-dynamic";

const STAT_COLS = [
  { key: "matches", label: "O" },
  { key: "wins", label: "G" },
  { key: "draws", label: "B" },
  { key: "losses", label: "M" },
  { key: "goalAverage", label: "Av" },
  { key: "goals", label: "Gol" },
  { key: "assists", label: "Asist" },
  { key: "motmCount", label: "MVP" },
] as const;

export default async function AdminSeasonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const season = await prisma.season.findUnique({ where: { id } });
  if (!season) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{season.name}</h1>
          <p className="text-sm text-slate-500">/sezonlar/{season.slug}</p>
        </div>
        <SeasonBadge status={season.status} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form action={updateSeasonStatusAction} className="flex items-center gap-2">
          <input type="hidden" name="seasonId" value={season.id} />
          <select name="status" defaultValue={season.status} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
            <option value="UPCOMING">Yakında</option>
            <option value="ACTIVE">Aktif</option>
            <option value="COMPLETED">Tamamlandı</option>
          </select>
          <button type="submit" className="text-sm text-blue-600 hover:underline">
            Durumu güncelle
          </button>
        </form>

        {!season.isCurrent && (
          <form action={setCurrentSeasonAction}>
            <input type="hidden" name="seasonId" value={season.id} />
            <button type="submit" className="text-sm text-blue-600 hover:underline">
              Güncel sezon yap
            </button>
          </form>
        )}
      </div>

      {season.mode === "ARCHIVED_FINAL" ? (
        <ArchivedStatsEditor seasonId={season.id} />
      ) : (
        <LiveMatchManager seasonId={season.id} />
      )}
    </div>
  );
}

async function ArchivedStatsEditor({ seasonId }: { seasonId: string }) {
  const [players, stats] = await Promise.all([
    prisma.player.findMany({ orderBy: { displayName: "asc" } }),
    prisma.seasonPlayerStat.findMany({ where: { seasonId } }),
  ]);

  const statsByPlayer = new Map(stats.map((s) => [s.playerId, s]));

  return (
    <div>
      <h2 className="font-semibold mb-3">Final Tablosu (elle girilir)</h2>
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-[1fr_repeat(8,3.5rem)_auto] gap-2 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
          <span>Oyuncu</span>
          {STAT_COLS.map((c) => (
            <span key={c.key}>{c.label}</span>
          ))}
          <span />
        </div>
        {players.map((player) => {
          const stat = statsByPlayer.get(player.id);
          return (
            <form
              key={player.id}
              action={upsertSeasonPlayerStatAction}
              className="grid grid-cols-[1fr_repeat(8,3.5rem)_auto] gap-2 items-center px-3 py-2 border-t border-slate-100"
            >
              <input type="hidden" name="seasonId" value={seasonId} />
              <input type="hidden" name="playerId" value={player.id} />
              <span className="text-sm font-medium truncate">{player.displayName}</span>
              {STAT_COLS.map((c) => (
                <input
                  key={c.key}
                  name={c.key}
                  type="number"
                  defaultValue={stat?.[c.key] ?? 0}
                  className="w-14 rounded border border-slate-300 px-1 py-0.5 text-sm"
                />
              ))}
              <button type="submit" className="text-xs text-blue-600 hover:underline">
                Kaydet
              </button>
            </form>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-400">
        Puan otomatik hesaplanır (Galibiyet×3 + Beraberlik×1), Av ve Gol/Asist/MVP elle girilir.
      </p>
      {stats.length > 0 && (
        <details className="mt-3 text-xs text-slate-400">
          <summary className="cursor-pointer">Bir satırı tamamen sil</summary>
          <div className="mt-2 space-y-1">
            {stats.map((s) => {
              const player = players.find((p) => p.id === s.playerId);
              return (
                <form key={s.id} action={deleteSeasonPlayerStatAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="seasonId" value={seasonId} />
                  <span>{player?.displayName}</span>
                  <button type="submit" className="text-red-600 hover:underline">
                    Sil
                  </button>
                </form>
              );
            })}
          </div>
        </details>
      )}
    </div>
  );
}

async function LiveMatchManager({ seasonId }: { seasonId: string }) {
  const matches = await prisma.match.findMany({
    where: { seasonId },
    orderBy: { weekNumber: "asc" },
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Maçlar</h2>
        <Link
          href={`/admin/seasons/${seasonId}/matches/new`}
          className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-sm font-medium"
        >
          + Hafta Ekle
        </Link>
      </div>
      {matches.length === 0 ? (
        <p className="text-sm text-slate-500">Henüz maç girilmedi.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {matches.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="font-medium">{m.weekNumber}. Hafta</span>
              <span className="text-slate-500">{new Date(m.playedOn).toLocaleDateString("tr-TR")}</span>
              <span className="ml-auto font-mono">
                {m.teamAName} {m.scoreA} - {m.scoreB} {m.teamBName}
              </span>
              <Link href={`/admin/seasons/${seasonId}/matches/${m.id}/edit`} className="text-blue-600 hover:underline">
                Düzenle
              </Link>
              <form action={deleteMatchAction}>
                <input type="hidden" name="matchId" value={m.id} />
                <input type="hidden" name="seasonId" value={seasonId} />
                <button type="submit" className="text-red-600 hover:underline">
                  Sil
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
