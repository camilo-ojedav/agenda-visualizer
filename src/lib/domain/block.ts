import { z } from "zod";

export const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
export const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const blockInputSchema = z
  .object({
    blockDate: z.string().regex(isoDateRegex, "Fecha inválida"),
    startTime: z.string().regex(timeRegex, "Hora de inicio inválida"),
    endTime: z.string().regex(timeRegex, "Hora de término inválida"),
    availableOnline: z.coerce.boolean().default(false),
    availablePresencial: z.coerce.boolean().default(false),
    title: z.string().trim().max(120).default(""),
    note: z.string().trim().max(500).default(""),
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "El término debe ser posterior al inicio",
    path: ["endTime"],
  });

export type BlockInput = z.infer<typeof blockInputSchema>;

export type AvailabilityBlock = BlockInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type AvailabilityStatus = "both" | "online" | "presencial" | "busy";

export function deriveStatus(block: {
  availableOnline: boolean;
  availablePresencial: boolean;
}): AvailabilityStatus {
  if (block.availableOnline && block.availablePresencial) return "both";
  if (block.availableOnline) return "online";
  if (block.availablePresencial) return "presencial";
  return "busy";
}

export const STATUS_META: Record<
  AvailabilityStatus,
  { label: string; short: string }
> = {
  both: {
    label: "Disponible online y presencial",
    short: "Online + presencial",
  },
  online: { label: "Disponible online", short: "Online" },
  presencial: { label: "Disponible presencial", short: "Presencial" },
  busy: { label: "Ocupado / No disponible", short: "Ocupado" },
};

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function blockDurationMinutes(block: {
  startTime: string;
  endTime: string;
}): number {
  return timeToMinutes(block.endTime) - timeToMinutes(block.startTime);
}

/** Horas de disponibilidad por tipo dentro de un bloque (para estadísticas). */
export function availabilityHours(block: AvailabilityBlock) {
  const hours = blockDurationMinutes(block) / 60;
  return {
    online: block.availableOnline ? hours : 0,
    presencial: block.availablePresencial ? hours : 0,
  };
}
