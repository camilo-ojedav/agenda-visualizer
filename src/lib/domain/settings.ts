import { z } from "zod";
import { isoDateRegex } from "./block";

export const weekModeSchema = z.enum(["current", "pinned"]);
export type WeekMode = z.infer<typeof weekModeSchema>;

export const emptyStateSchema = z.enum(["online", "busy", "unknown"]);
export type EmptyState = z.infer<typeof emptyStateSchema>;

export const settingsInputSchema = z
  .object({
    siteTitle: z.string().trim().min(1).max(80).default("Mi agenda"),
    weekMode: weekModeSchema.default("current"),
    pinnedWeekStart: z.string().regex(isoDateRegex).nullable().default(null),
    startHour: z.coerce.number().int().min(0).max(23).default(8),
    endHour: z.coerce.number().int().min(1).max(24).default(21),
    showWeekends: z.coerce.boolean().default(true),
    defaultEmptyState: emptyStateSchema.default("online"),
  })
  .refine((value) => value.endHour > value.startHour, {
    message: "La hora de término debe ser mayor que la de inicio",
    path: ["endHour"],
  });

export type AgendaSettings = z.infer<typeof settingsInputSchema>;

export const DEFAULT_SETTINGS: AgendaSettings = {
  siteTitle: "Mi agenda",
  weekMode: "current",
  pinnedWeekStart: null,
  startHour: 8,
  endHour: 21,
  showWeekends: true,
  defaultEmptyState: "online",
};

export const EMPTY_STATE_META: Record<EmptyState, string> = {
  online: "Disponible online por defecto",
  busy: "No disponible por defecto",
  unknown: "Sin información",
};
