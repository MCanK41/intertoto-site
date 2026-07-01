import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updatePlayerAction } from "@/lib/player-actions";
import { PlayerAvatar } from "@/components/PlayerAvatar";

export default async function EditPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await prisma.player.findUnique({ where: { id } });
  if (!player) notFound();

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Oyuncuyu Düzenle</h1>
      <PlayerAvatar photoUrl={player.photoUrl} displayName={player.displayName} size={64} />
      <form action={updatePlayerAction} className="space-y-3">
        <input type="hidden" name="id" value={player.id} />
        <div>
          <label className="block text-sm font-medium mb-1">İsim</label>
          <input
            name="displayName"
            defaultValue={player.displayName}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Yeni fotoğraf (opsiyonel)</label>
          <input type="file" name="photo" accept="image/*" className="w-full text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={player.isActive} />
          Aktif (kadroda)
        </label>
        <button type="submit" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
          Kaydet
        </button>
      </form>
    </div>
  );
}
