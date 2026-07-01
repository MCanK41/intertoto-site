import Link from "next/link";
import { getAllSeasons } from "@/lib/standings";
import { SeasonBadge } from "@/components/SeasonBadge";
import { setCurrentSeasonAction } from "@/lib/season-actions";

export const dynamic = "force-dynamic";

export default async function AdminSeasonsPage() {
  const seasons = await getAllSeasons();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sezonlar</h1>
        <Link href="/admin/seasons/new" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          + Sezon Ekle
        </Link>
      </div>
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {seasons.map((s) => (
          <li key={s.id} className="flex items-center gap-3 px-4 py-3">
            <Link href={`/admin/seasons/${s.id}`} className="font-medium flex-1 hover:underline">
              {s.name}
            </Link>
            <SeasonBadge status={s.status} />
            {s.isCurrent ? (
              <span className="text-xs font-medium text-emerald-600">Güncel</span>
            ) : (
              <form action={setCurrentSeasonAction}>
                <input type="hidden" name="seasonId" value={s.id} />
                <button type="submit" className="text-xs text-blue-600 hover:underline">
                  Güncel yap
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
