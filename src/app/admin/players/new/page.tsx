import { createPlayerAction } from "@/lib/player-actions";

export default function NewPlayerPage() {
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Yeni Oyuncu</h1>
      <form action={createPlayerAction} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">İsim</label>
          <input name="displayName" required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Fotoğraf (opsiyonel)</label>
          <input type="file" name="photo" accept="image/*" className="w-full text-sm" />
        </div>
        <button type="submit" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          Kaydet
        </button>
      </form>
    </div>
  );
}
