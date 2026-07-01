import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PlayerAvatar } from "@/components/PlayerAvatar";

export const dynamic = "force-dynamic";

export default async function AdminPlayersPage() {
  const players = await prisma.player.findMany({ orderBy: { displayName: "asc" } });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Oyuncular</h1>
        <Link href="/admin/players/new" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          + Oyuncu Ekle
        </Link>
      </div>
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {players.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-4 py-3">
            <PlayerAvatar photoUrl={p.photoUrl} displayName={p.displayName} size={36} />
            <span className="font-medium flex-1">{p.displayName}</span>
            {!p.isActive && <span className="text-xs text-slate-400">(pasif)</span>}
            <Link href={`/admin/players/${p.id}/edit`} className="text-sm text-blue-600 hover:underline">
              Düzenle
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
