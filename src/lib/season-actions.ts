"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { slugify } from "@/lib/slugify";
import { SeasonMode, SeasonStatus } from "@prisma/client";

export async function createSeasonAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const mode = String(formData.get("mode") ?? "LIVE") as SeasonMode;
  const status = String(formData.get("status") ?? "UPCOMING") as SeasonStatus;
  const isCurrent = formData.get("isCurrent") === "on";
  const startDateRaw = String(formData.get("startDate") ?? "");

  if (!name) throw new Error("Sezon adı gerekli.");

  const slug = slugify(name);

  if (isCurrent) {
    await prisma.season.updateMany({ where: { isCurrent: true }, data: { isCurrent: false } });
  }

  const season = await prisma.season.create({
    data: {
      name,
      slug,
      mode,
      status,
      isCurrent,
      startDate: startDateRaw ? new Date(startDateRaw) : null,
    },
  });

  revalidatePath("/");
  revalidatePath("/sezonlar");
  redirect(`/admin/seasons/${season.id}`);
}

export async function setCurrentSeasonAction(formData: FormData) {
  await requireAdmin();
  const seasonId = String(formData.get("seasonId"));

  await prisma.season.updateMany({ where: { isCurrent: true }, data: { isCurrent: false } });
  await prisma.season.update({ where: { id: seasonId }, data: { isCurrent: true } });

  revalidatePath("/");
  revalidatePath("/sezonlar");
  revalidatePath(`/admin/seasons/${seasonId}`);
}

export async function updateSeasonStatusAction(formData: FormData) {
  await requireAdmin();
  const seasonId = String(formData.get("seasonId"));
  const status = String(formData.get("status")) as SeasonStatus;

  await prisma.season.update({ where: { id: seasonId }, data: { status } });

  revalidatePath("/");
  revalidatePath("/sezonlar");
  revalidatePath(`/admin/seasons/${seasonId}`);
}

export async function upsertSeasonPlayerStatAction(formData: FormData) {
  await requireAdmin();

  const seasonId = String(formData.get("seasonId"));
  const playerId = String(formData.get("playerId"));
  const matches = Number(formData.get("matches") ?? 0);
  const wins = Number(formData.get("wins") ?? 0);
  const draws = Number(formData.get("draws") ?? 0);
  const losses = Number(formData.get("losses") ?? 0);
  const goalAverage = Number(formData.get("goalAverage") ?? 0);
  const goals = Number(formData.get("goals") ?? 0);
  const assists = Number(formData.get("assists") ?? 0);
  const motmCount = Number(formData.get("motmCount") ?? 0);
  const points = wins * 3 + draws * 1;

  await prisma.seasonPlayerStat.upsert({
    where: { seasonId_playerId: { seasonId, playerId } },
    update: { matches, wins, draws, losses, points, goalAverage, goals, assists, motmCount },
    create: {
      seasonId,
      playerId,
      matches,
      wins,
      draws,
      losses,
      points,
      goalAverage,
      goals,
      assists,
      motmCount,
    },
  });

  revalidatePath(`/admin/seasons/${seasonId}`);
  revalidatePath("/sezonlar");
  revalidatePath("/");
}

export async function deleteSeasonPlayerStatAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const seasonId = String(formData.get("seasonId"));

  await prisma.seasonPlayerStat.delete({ where: { id } });

  revalidatePath(`/admin/seasons/${seasonId}`);
  revalidatePath("/sezonlar");
  revalidatePath("/");
}
