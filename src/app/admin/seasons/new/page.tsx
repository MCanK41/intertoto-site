import { createSeasonAction } from "@/lib/season-actions";

export default function NewSeasonPage() {
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Yeni Sezon</h1>
      <form action={createSeasonAction} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Sezon adı</label>
          <input name="name" required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tip</label>
          <select name="mode" className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="LIVE">Canlı (haftalık maç girilecek)</option>
            <option value="ARCHIVED_FINAL">Arşiv (final tablo elle girilecek)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Durum</label>
          <select name="status" className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="UPCOMING">Yakında</option>
            <option value="ACTIVE">Aktif</option>
            <option value="COMPLETED">Tamamlandı</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Başlangıç tarihi (opsiyonel)</label>
          <input type="date" name="startDate" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isCurrent" />
          Bu sezonu güncel sezon yap
        </label>
        <button type="submit" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          Oluştur
        </button>
      </form>
    </div>
  );
}
