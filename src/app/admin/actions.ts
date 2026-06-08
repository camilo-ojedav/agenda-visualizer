"use server";

import { revalidatePath } from "next/cache";
import { checkAdmin } from "@/lib/auth/require-admin";
import {
  createBlock,
  deleteBlock,
  updateBlock,
} from "@/lib/db/blocks-repository";
import { saveSettings } from "@/lib/db/settings-repository";
import { blockInputSchema, type BlockInput } from "@/lib/domain/block";
import {
  settingsInputSchema,
  type AgendaSettings,
} from "@/lib/domain/settings";

export type ActionResult = { ok: true } | { ok: false; message: string };

async function ensureAdmin(): Promise<string | null> {
  const check = await checkAdmin();
  if (check.ok) return null;
  return check.reason === "signed-out"
    ? "Inicia sesión para editar la agenda."
    : "No tienes permiso para editar esta agenda.";
}

function firstError(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Datos inválidos.";
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function createBlockAction(
  input: BlockInput,
): Promise<ActionResult> {
  const error = await ensureAdmin();
  if (error) return { ok: false, message: error };

  const parsed = blockInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };

  await createBlock(parsed.data);
  revalidateAll();
  return { ok: true };
}

export async function updateBlockAction(
  id: string,
  input: BlockInput,
): Promise<ActionResult> {
  const error = await ensureAdmin();
  if (error) return { ok: false, message: error };

  const parsed = blockInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };

  const updated = await updateBlock(id, parsed.data);
  if (!updated) return { ok: false, message: "No encontré ese bloque." };

  revalidateAll();
  return { ok: true };
}

export async function deleteBlockAction(id: string): Promise<ActionResult> {
  const error = await ensureAdmin();
  if (error) return { ok: false, message: error };

  const deleted = await deleteBlock(id);
  if (!deleted) return { ok: false, message: "No encontré ese bloque." };

  revalidateAll();
  return { ok: true };
}

export async function saveSettingsAction(
  input: AgendaSettings,
): Promise<ActionResult> {
  const error = await ensureAdmin();
  if (error) return { ok: false, message: error };

  const parsed = settingsInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };

  await saveSettings(parsed.data);
  revalidateAll();
  return { ok: true };
}
