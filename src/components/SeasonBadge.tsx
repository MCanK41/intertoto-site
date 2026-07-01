import type { SeasonStatus } from "@prisma/client";

const LABELS: Record<SeasonStatus, string> = {
  UPCOMING: "Yakında",
  ACTIVE: "Aktif",
  COMPLETED: "Tamamlandı",
};

const STYLES: Record<SeasonStatus, string> = {
  UPCOMING: "bg-amber-100 text-amber-800",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  COMPLETED: "bg-slate-200 text-slate-700",
};

export function SeasonBadge({ status }: { status: SeasonStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  );
}
