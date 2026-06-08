import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { isDatabaseConfigured } from "@/lib/config";
import {
  DEFAULT_SETTINGS,
  settingsInputSchema,
  type AgendaSettings,
} from "@/lib/domain/settings";
import { getDb } from "./client";
import { agendaSettings } from "./schema";

const SETTINGS_ID = "global";
const localDataPath = path.join(process.cwd(), ".data", "agenda-settings.json");

type SettingsRow = typeof agendaSettings.$inferSelect;

export async function getSettings(): Promise<AgendaSettings> {
  if (isDatabaseConfigured) {
    const [row] = await getDb()
      .select()
      .from(agendaSettings)
      .where(eq(agendaSettings.id, SETTINGS_ID))
      .limit(1);
    return row ? normalize(row) : DEFAULT_SETTINGS;
  }

  try {
    const raw = await readFile(localDataPath, "utf8");
    return settingsInputSchema.parse({
      ...DEFAULT_SETTINGS,
      ...JSON.parse(raw),
    });
  } catch (error) {
    if (isEnoent(error)) {
      return DEFAULT_SETTINGS;
    }
    throw error;
  }
}

export async function saveSettings(
  input: AgendaSettings,
): Promise<AgendaSettings> {
  const parsed = settingsInputSchema.parse(input);
  const now = new Date().toISOString();

  if (isDatabaseConfigured) {
    const [row] = await getDb()
      .insert(agendaSettings)
      .values({ id: SETTINGS_ID, ...parsed, updatedAt: now })
      .onConflictDoUpdate({
        target: agendaSettings.id,
        set: { ...parsed, updatedAt: now },
      })
      .returning();
    return normalize(row);
  }

  await mkdir(path.dirname(localDataPath), { recursive: true });
  await writeFile(localDataPath, JSON.stringify(parsed, null, 2), "utf8");
  return parsed;
}

function normalize(row: SettingsRow): AgendaSettings {
  return settingsInputSchema.parse({
    siteTitle: row.siteTitle,
    weekMode: row.weekMode,
    pinnedWeekStart: row.pinnedWeekStart,
    startHour: row.startHour,
    endHour: row.endHour,
    showWeekends: row.showWeekends,
    defaultEmptyState: row.defaultEmptyState,
  });
}

function isEnoent(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}
