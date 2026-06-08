"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { saveSettingsAction } from "@/app/admin/actions";
import {
  EMPTY_STATE_META,
  type AgendaSettings,
  type EmptyState,
  type WeekMode,
} from "@/lib/domain/settings";
import { todayIso, weekStartIso } from "@/lib/time/week";

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SettingsForm({
  settings,
  onSaved,
}: {
  settings: AgendaSettings;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<AgendaSettings>(settings);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof AgendaSettings>(
    key: K,
    value: AgendaSettings[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStatus("idle");
  }

  function submit() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveSettingsAction(form);
      if (result.ok) {
        setStatus("saved");
        onSaved();
      } else {
        setStatus("error");
        setMessage(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs font-medium text-muted-foreground">
            Título del sitio
          </span>
          <input
            type="text"
            value={form.siteTitle}
            maxLength={80}
            onChange={(e) => set("siteTitle", e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Semana que se muestra al público
          </span>
          <select
            value={form.weekMode}
            onChange={(e) => set("weekMode", e.target.value as WeekMode)}
            className={inputClass}
          >
            <option value="current">Semana actual (automática)</option>
            <option value="pinned">Semana fija</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Semana fija (si eliges “fija”)
          </span>
          <input
            type="date"
            value={form.pinnedWeekStart ?? ""}
            disabled={form.weekMode !== "pinned"}
            onChange={(e) =>
              set(
                "pinnedWeekStart",
                e.target.value ? weekStartIso(e.target.value) : null,
              )
            }
            className={`${inputClass} disabled:opacity-50`}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Hora de inicio
          </span>
          <input
            type="number"
            min={0}
            max={23}
            value={form.startHour}
            onChange={(e) => set("startHour", Number(e.target.value))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Hora de término
          </span>
          <input
            type="number"
            min={1}
            max={24}
            value={form.endHour}
            onChange={(e) => set("endHour", Number(e.target.value))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs font-medium text-muted-foreground">
            Significado del espacio libre (vacío)
          </span>
          <select
            value={form.defaultEmptyState}
            onChange={(e) =>
              set("defaultEmptyState", e.target.value as EmptyState)
            }
            className={inputClass}
          >
            {(Object.keys(EMPTY_STATE_META) as EmptyState[]).map((key) => (
              <option key={key} value={key}>
                {EMPTY_STATE_META[key]}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 sm:col-span-2">
          <span className="text-sm">Mostrar fin de semana (sáb y dom)</span>
          <Switch
            checked={form.showWeekends}
            onChange={(v) => set("showWeekends", v)}
            label="Mostrar fin de semana"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={submit} disabled={pending}>
          <Save className="h-4 w-4" aria-hidden />
          {pending ? "Guardando…" : "Guardar configuración"}
        </Button>
        {status === "saved" ? (
          <span className="text-sm text-emerald-600 dark:text-emerald-400">
            Guardado ✓
          </span>
        ) : null}
        {status === "error" && message ? (
          <span className="text-sm text-rose-600 dark:text-rose-400">
            {message}
          </span>
        ) : null}
      </div>

      {form.weekMode === "current" ? (
        <p className="text-xs text-muted-foreground">
          La vista pública seguirá automáticamente la semana de hoy (
          {weekStartIso(todayIso())}).
        </p>
      ) : null}
    </div>
  );
}
