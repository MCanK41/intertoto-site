import Link from "next/link";
import { getCurrentSeason } from "@/lib/standings";
import { SeasonView } from "@/components/SeasonView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const season = await getCurrentSeason();

  if (!season) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
        <p className="text-slate-500">Henüz aktif bir sezon yok.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SeasonView season={season} />
      <div className="text-center">
        <Link href="/sezonlar" className="text-sm font-medium text-blue-600 hover:underline">
          Tüm sezonları gör →
        </Link>
      </div>
    </div>
  );
}
