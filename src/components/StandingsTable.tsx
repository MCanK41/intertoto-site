import Link from "next/link";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import type { StandingRow } from "@/lib/standings";

export function StandingsTable({ rows }: { rows: StandingRow[] }) {
  if (rows.length === 0) {
    return <p className="text-slate-500 text-sm">Henüz puan durumu yok.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 text-slate-500 text-left">
            <th className="px-3 py-2 font-medium">#</th>
            <th className="px-3 py-2 font-medium">Oyuncu</th>
            <th className="px-3 py-2 font-medium text-center">O</th>
            <th className="px-3 py-2 font-medium text-center">G</th>
            <th className="px-3 py-2 font-medium text-center">B</th>
            <th className="px-3 py-2 font-medium text-center">M</th>
            <th className="px-3 py-2 font-medium text-center">Av</th>
            <th className="px-3 py-2 font-medium text-center">Gol</th>
            <th className="px-3 py-2 font-medium text-center">Asist</th>
            <th className="px-3 py-2 font-medium text-center">MVP</th>
            <th className="px-3 py-2 font-medium text-center">Puan</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.playerId} className="border-t border-slate-100 hover:bg-slate-50">
              <td className="px-3 py-2 text-slate-500">{index + 1}</td>
              <td className="px-3 py-2">
                <Link href={`/oyuncular/${row.playerId}`} className="flex items-center gap-2 font-medium text-slate-900 hover:underline">
                  <PlayerAvatar photoUrl={row.photoUrl} displayName={row.displayName} size={28} />
                  {row.displayName}
                </Link>
              </td>
              <td className="px-3 py-2 text-center">{row.matches}</td>
              <td className="px-3 py-2 text-center">{row.wins}</td>
              <td className="px-3 py-2 text-center">{row.draws}</td>
              <td className="px-3 py-2 text-center">{row.losses}</td>
              <td className="px-3 py-2 text-center">
                {row.goalAverage > 0 ? `+${row.goalAverage}` : row.goalAverage}
              </td>
              <td className="px-3 py-2 text-center">{row.goals}</td>
              <td className="px-3 py-2 text-center">{row.assists}</td>
              <td className="px-3 py-2 text-center">{row.motmCount}</td>
              <td className="px-3 py-2 text-center font-semibold">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
