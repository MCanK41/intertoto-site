import Link from "next/link";
import { getAllSeasons } from "@/lib/standings";
import { SeasonBadge } from "@/components/SeasonBadge";

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const seasons = await getAllSeasons();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sezonlar</h1>
      {seasons.length === 0 ? (
        <p className="text-slate-500">Henüz sezon eklenmedi.</p>
      ) : (
        <ul className="space-y-3">
          {seasons.map((season) => (
            <li key={season.id}>
              <Link
                href={`/sezonlar/${season.slug}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-slate-300"
              >
                <span className="font-medium">{season.name}</span>
                <SeasonBadge status={season.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
