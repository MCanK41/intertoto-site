import Link from "next/link";
import { getCurrentSeason } from "@/lib/standings";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const season = await getCurrentSeason();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Paneli</h1>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-500 mb-1">Güncel sezon</p>
        {season ? (
          <>
            <p className="font-semibold">{season.name}</p>
            <Link href={`/admin/seasons/${season.id}`} className="text-sm text-blue-600 hover:underline">
              Yönet →
            </Link>
          </>
        ) : (
          <p className="text-slate-500">Henüz güncel sezon seçilmedi.</p>
        )}
      </div>

      <div className="flex gap-3">
        <Link href="/admin/players" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          Oyuncular
        </Link>
        <Link href="/admin/seasons" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          Sezonlar
        </Link>
      </div>
    </div>
  );
}
