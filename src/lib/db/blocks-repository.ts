import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { isDatabaseConfigured } from "@/lib/config";
import {
  blockInputSchema,
  type AvailabilityBlock,
  type BlockInput,
} from "@/lib/domain/block";
import { getDb } from "./client";
import { demoBlocks } from "./demo-seed";
import { availabilityBlocks } from "./schema";

const localDataPath = path.join(
  process.cwd(),
  ".data",
  "availability-blocks.json",
);

type BlockRow = typeof availabilityBlocks.$inferSelect;

export async function listBlocksInRange(
  startDate: string,
  endDate: string,
): Promise<AvailabilityBlock[]> {
  if (isDatabaseConfigured) {
    const rows = await getDb()
      .select()
      .from(availabilityBlocks)
      .where(
        and(
          gte(availabilityBlocks.blockDate, startDate),
          lte(availabilityBlocks.blockDate, endDate),
        ),
      )
      .orderBy(
        asc(availabilityBlocks.blockDate),
        asc(availabilityBlocks.startTime),
      );

    return rows.map(normalize);
  }

  const all = await readLocal();
  return all
    .filter((block) => block.blockDate >= startDate && block.blockDate <= endDate)
    .sort(
      (a, b) =>
        a.blockDate.localeCompare(b.blockDate) ||
        a.startTime.localeCompare(b.startTime),
    );
}

export async function createBlock(
  input: BlockInput,
): Promise<AvailabilityBlock> {
  const parsed = blockInputSchema.parse(input);
  const now = new Date().toISOString();

  if (isDatabaseConfigured) {
    const [row] = await getDb()
      .insert(availabilityBlocks)
      .values({ ...parsed, updatedAt: now })
      .returning();
    return normalize(row);
  }

  const all = await readLocal();
  const block: AvailabilityBlock = {
    id: randomUUID(),
    ...parsed,
    createdAt: now,
    updatedAt: now,
  };
  all.push(block);
  await writeLocal(all);
  return block;
}

export async function updateBlock(
  id: string,
  input: BlockInput,
): Promise<AvailabilityBlock | null> {
  const parsed = blockInputSchema.parse(input);
  const now = new Date().toISOString();

  if (isDatabaseConfigured) {
    const [row] = await getDb()
      .update(availabilityBlocks)
      .set({ ...parsed, updatedAt: now })
      .where(eq(availabilityBlocks.id, id))
      .returning();
    return row ? normalize(row) : null;
  }

  const all = await readLocal();
  const index = all.findIndex((block) => block.id === id);
  if (index < 0) {
    return null;
  }
  all[index] = { ...all[index], ...parsed, updatedAt: now };
  await writeLocal(all);
  return all[index];
}

export async function deleteBlock(id: string): Promise<boolean> {
  if (isDatabaseConfigured) {
    const deleted = await getDb()
      .delete(availabilityBlocks)
      .where(eq(availabilityBlocks.id, id))
      .returning({ id: availabilityBlocks.id });
    return deleted.length > 0;
  }

  const all = await readLocal();
  const next = all.filter((block) => block.id !== id);
  if (next.length === all.length) {
    return false;
  }
  await writeLocal(next);
  return true;
}

function normalize(row: BlockRow): AvailabilityBlock {
  return {
    id: row.id,
    blockDate: row.blockDate,
    startTime: row.startTime,
    endTime: row.endTime,
    availableOnline: row.availableOnline,
    availablePresencial: row.availablePresencial,
    title: row.title ?? "",
    note: row.note ?? "",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function readLocal(): Promise<AvailabilityBlock[]> {
  try {
    const raw = await readFile(localDataPath, "utf8");
    return JSON.parse(raw) as AvailabilityBlock[];
  } catch (error) {
    if (isEnoent(error)) {
      // Primera ejecución en modo demo: sembramos datos de ejemplo.
      return demoBlocks();
    }
    throw error;
  }
}

async function writeLocal(blocks: AvailabilityBlock[]): Promise<void> {
  await mkdir(path.dirname(localDataPath), { recursive: true });
  await writeFile(localDataPath, JSON.stringify(blocks, null, 2), "utf8");
}

function isEnoent(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}
