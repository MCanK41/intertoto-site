import Link from "next/link";
import { PlayerAvatar } from "@/components/PlayerAvatar";

export interface AwardEntry {
  playerId: string;
  displayName: string;
  photoUrl: string | null;
  value: number;
}

export function AwardCard({ title, entries, suffix }: { title: string; entries: AwardEntry[]; suffix: string }) {
  const top = entries.filter((e) => e.value > 0).slice(0, 5);

  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <h3 className="font-semibold text-slate-900 mb-3">{title}</h3>
      {top.length === 0 ? (
        <p className="text-sm text-slate-500">Henüz veri yok.</p>
      ) : (
        <ol className="space-y-2">
          {top.map((entry, index) => (
            <li key={entry.playerId} className="flex items-center gap-2 text-sm">
              <span className="w-4 text-slate-400">{index + 1}</span>
              <Link href={`/oyuncular/${entry.playerId}`} className="flex items-center gap-2 hover:underline">
                <PlayerAvatar photoUrl={entry.photoUrl} displayName={entry.displayName} size={24} />
                <span className="font-medium text-slate-900">{entry.displayName}</span>
              </Link>
              <span className="ml-auto text-slate-500">
                {entry.value} {suffix}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
