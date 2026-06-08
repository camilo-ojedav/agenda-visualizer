import { type AvailabilityBlock } from "@/lib/domain/block";
import { addDaysIso, todayIso, weekStartIso } from "@/lib/time/week";

/**
 * Datos de ejemplo para el modo demo (sin Neon configurado). Se anclan a la
 * semana actual para que la vista pública se vea poblada al arrancar.
 */
export function demoBlocks(): AvailabilityBlock[] {
  const monday = weekStartIso(todayIso());
  const now = new Date().toISOString();

  const make = (
    dayOffset: number,
    startTime: string,
    endTime: string,
    availableOnline: boolean,
    availablePresencial: boolean,
    title: string,
  ): AvailabilityBlock => ({
    id: `demo-${dayOffset}-${startTime}`,
    blockDate: addDaysIso(monday, dayOffset),
    startTime,
    endTime,
    availableOnline,
    availablePresencial,
    title,
    note: "",
    createdAt: now,
    updatedAt: now,
  });

  return [
    make(0, "13:00", "14:00", false, false, "Almuerzo"),
    make(1, "10:00", "12:00", true, true, "Atención en oficina"),
    make(1, "18:00", "19:30", true, false, "Mentoría online"),
    make(2, "09:00", "11:00", false, false, "Reunión interna"),
    make(3, "15:00", "17:00", false, true, "Consulta presencial"),
    make(4, "16:00", "18:00", true, true, "Disponible mixto"),
    make(5, "11:00", "13:00", true, false, "Clases online"),
  ];
}
