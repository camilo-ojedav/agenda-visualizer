import { todayIso, weekStartIso } from "@/lib/time/week";
import { type AgendaSettings } from "./settings";

/** Lunes de la semana que debe mostrar la vista pública según la configuración. */
export function publicWeekStart(settings: AgendaSettings): string {
  if (settings.weekMode === "pinned" && settings.pinnedWeekStart) {
    return weekStartIso(settings.pinnedWeekStart);
  }
  return weekStartIso(todayIso());
}
