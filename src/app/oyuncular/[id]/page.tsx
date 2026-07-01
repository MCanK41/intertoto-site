import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getPlayerCareerStats } from "@/lib/standings";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { SeasonBadge } from "@/components/SeasonBadge";

export const dynamic = "force-dynamic";

export default async function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await prisma.player.findUnique({ where: { id } });
  if (!player) notFound();

  const { perSeason, totals } = await getPlayerCareerStats(id);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <PlayerAvatar photoUrl={player.photoUrl} displayName={player.displayName} size={72} />
        <div>
          <h1 className="text-2xl font-bold">{player.displayName}</h1>
          <p className="text-slate-500 text-sm">Kariyer istatistikleri</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Maç" value={totals.matches} />
        <Stat label="Puan" value={totals.points} />
        <Stat label="Gol" value={totals.goals} />
        <Stat label="Asist" value={totals.assists} />
        <Stat label="Galibiyet" value={totals.wins} />
        <Stat label="Beraberlik" value={totals.draws} />
        <Stat label="Mağlubiyet" value={totals.losses} />
        <Stat label="MVP" value={totals.motmCount} />
      </div>

      <div>
        <h2 className="font-semibold mb-3">Sezon Sezon</h2>
        {perSeason.length === 0 ? (
          <p className="text-slate-500 text-sm">Bu oyuncu henüz bir sezonda yer almadı.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-left">
                  <th className="px-3 py-2 font-medium">Sezon</th>
                  <th className="px-3 py-2 font-medium text-center">O</th>
                  <th className="px-3 py-2 font-medium text-center">Puan</th>
                  <th className="px-3 py-2 font-medium text-center">Gol</th>
                  <th className="px-3 py-2 font-medium text-center">Asist</th>
                </tr>
              </thead>
              <tbody>
                {perSeason.map((row) => (
                  <tr key={row.season.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">
                      <Link href={`/sezonlar/${row.season.slug}`} className="hover:underline font-medium">
                        {row.season.name}
                      </Link>{" "}
                      <SeasonBadge status={row.season.status} />
                    </td>
                    <td className="px-3 py-2 text-center">{row.matches}</td>
                    <td className="px-3 py-2 text-center">{row.points}</td>
                    <td className="px-3 py-2 text-center">{row.goals}</td>
                    <td className="px-3 py-2 text-center">{row.assists}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}
