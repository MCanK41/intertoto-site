"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { Team, SeasonStatus } from "@prisma/client";

interface ParsedMatchForm {
  seasonId: string;
  weekNumber: number;
  playedOn: Date;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  playerStats: { playerId: string; team: Team; goals: number; assists: number; isMotm: boolean }[];
}

async function parseMatchForm(formData: FormData): Promise<ParsedMatchForm> {
  const seasonId = String(formData.get("seasonId"));
  const weekNumber = Number(formData.get("weekNumber") ?? 0);
  const playedOnRaw = String(formData.get("playedOn") ?? "");
  const teamAName = String(formData.get("teamAName") ?? "A Takımı").trim() || "A Takımı";
  const teamBName = String(formData.get("teamBName") ?? "B Takımı").trim() || "B Takımı";
  const scoreA = Number(formData.get("scoreA") ?? 0);
  const scoreB = Number(formData.get("scoreB") ?? 0);

  if (!seasonId || !weekNumber || !playedOnRaw) {
    throw new Error("Sezon, hafta numarası ve tarih gerekli.");
  }

  // Intentionally not filtered to active players: a match being edited may
  // reference a player who was later deactivated, and their roster fields
  // still need to round-trip through the form untouched.
  const players = await prisma.player.findMany();
  const playerStats: ParsedMatchForm["playerStats"] = [];

  for (const player of players) {
    const team = formData.get(`player_${player.id}_team`);
    if (team !== "A" && team !== "B") continue;

    playerStats.push({
      playerId: player.id,
      team: team as Team,
      goals: Number(formData.get(`player_${player.id}_goals`) ?? 0),
      assists: Number(formData.get(`player_${player.id}_assists`) ?? 0),
      isMotm: formData.get(`player_${player.id}_motm`) === "on",
    });
  }

  if (playerStats.length === 0) {
    throw new Error("En az bir oyuncu bir takıma atanmalı.");
  }

  return {
    seasonId,
    weekNumber,
    playedOn: new Date(playedOnRaw),
    teamAName,
    teamBName,
    scoreA,
    scoreB,
    playerStats,
  };
}

export async function createMatchAction(formData: FormData) {
  await requireAdmin();
  const parsed = await parseMatchForm(formData);

  await prisma.$transaction(async (tx) => {
    const match = await tx.match.create({
      data: {
        seasonId: parsed.seasonId,
        weekNumber: parsed.weekNumber,
        playedOn: parsed.playedOn,
        teamAName: parsed.teamAName,
        teamBName: parsed.teamBName,
        scoreA: parsed.scoreA,
        scoreB: parsed.scoreB,
      },
    });

    await tx.matchPlayerStat.createMany({
      data: parsed.playerStats.map((s) => ({ ...s, matchId: match.id })),
    });

    await tx.season.updateMany({
      where: { id: parsed.seasonId, status: SeasonStatus.UPCOMING },
      data: { status: SeasonStatus.ACTIVE },
    });
  });

  const season = await prisma.season.findUnique({ where: { id: parsed.seasonId } });
  revalidatePath("/");
  if (season) revalidatePath(`/sezonlar/${season.slug}`);
  redirect(`/admin/seasons/${parsed.seasonId}`);
}

export async function updateMatchAction(formData: FormData) {
  await requireAdmin();
  const matchId = String(formData.get("matchId"));
  const parsed = await parseMatchForm(formData);

  await prisma.$transaction(async (tx) => {
    await tx.match.update({
      where: { id: matchId },
      data: {
        weekNumber: parsed.weekNumber,
        playedOn: parsed.playedOn,
        teamAName: parsed.teamAName,
        teamBName: parsed.teamBName,
        scoreA: parsed.scoreA,
        scoreB: parsed.scoreB,
      },
    });

    // Replace the roster wholesale rather than diffing it, since a week's
    // lineup can change shape entirely between edits (different players,
    // different teams) and there's no meaningful identity to preserve
    // per-row across an edit.
    await tx.matchPlayerStat.deleteMany({ where: { matchId } });
    await tx.matchPlayerStat.createMany({
      data: parsed.playerStats.map((s) => ({ ...s, matchId })),
    });
  });

  const season = await prisma.season.findUnique({ where: { id: parsed.seasonId } });
  revalidatePath("/");
  if (season) revalidatePath(`/sezonlar/${season.slug}`);
  redirect(`/admin/seasons/${parsed.seasonId}`);
}

export async function deleteMatchAction(formData: FormData) {
  await requireAdmin();
  const matchId = String(formData.get("matchId"));
  const seasonId = String(formData.get("seasonId"));

  await prisma.match.delete({ where: { id: matchId } });

  const season = await prisma.season.findUnique({ where: { id: seasonId } });
  revalidatePath("/");
  if (season) revalidatePath(`/sezonlar/${season.slug}`);
  redirect(`/admin/seasons/${seasonId}`);
}
