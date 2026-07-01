"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

async function maybeUploadPhoto(formData: FormData): Promise<string | undefined> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return undefined;

  const ext = file.name.split(".").pop() || "jpg";
  const path = `players/${crypto.randomUUID()}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const supabaseAdmin = getSupabaseAdmin();

  const { error } = await supabaseAdmin.storage
    .from("avatars")
    .upload(path, Buffer.from(arrayBuffer), { contentType: file.type, upsert: false });

  if (error) throw new Error(`Fotoğraf yüklenemedi: ${error.message}`);

  const { data } = supabaseAdmin.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}

export async function createPlayerAction(formData: FormData) {
  await requireAdmin();

  const displayName = String(formData.get("displayName") ?? "").trim();
  if (!displayName) throw new Error("İsim gerekli.");

  const photoUrl = await maybeUploadPhoto(formData);

  await prisma.player.create({ data: { displayName, photoUrl } });

  revalidatePath("/admin/players");
  redirect("/admin/players");
}

export async function updatePlayerAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id"));
  const displayName = String(formData.get("displayName") ?? "").trim();
  const isActive = formData.get("isActive") === "on";
  if (!displayName) throw new Error("İsim gerekli.");

  const photoUrl = await maybeUploadPhoto(formData);

  await prisma.player.update({
    where: { id },
    data: { displayName, isActive, ...(photoUrl ? { photoUrl } : {}) },
  });

  revalidatePath("/admin/players");
  revalidatePath(`/oyuncular/${id}`);
  redirect("/admin/players");
}
