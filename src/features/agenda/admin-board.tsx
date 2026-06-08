"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarRange, Eye, Plus, Settings2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { WeekCalendar } from "@/components/week-calendar";
import { WeekSwitcher } from "@/components/week-switcher";
import {
  minutesToTime,
  timeToMinutes,
  type AvailabilityBlock,
} from "@/lib/domain/block";
import { todayIso } from "@/lib/time/week";
import { type AgendaSettings } from "@/lib/domain/settings";
import { BlockEditor, type EditorBlock } from "./block-editor";
import { SettingsForm } from "./settings-form";
import { AvailabilityStats } from "./availability-stats";

export function AdminBoard({
  settings,
  days,
  weekStart,
  weekRangeLabel,
  blocks,
  isDemo,
  allowlistConfigured,
  userControl,
}: {
  settings: AgendaSettings;
  days: string[];
  weekStart: string;
  weekRangeLabel: string;
  blocks: AvailabilityBlock[];
  isDemo: boolean;
  allowlistConfigured: boolean;
  userControl: React.ReactNode;
}) {
  const router = useRouter();
  const [editor, setEditor] = useState<EditorBlock | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  function refresh() {
    router.refresh();
  }

  function defaultDay() {
    return days.includes(todayIso()) ? todayIso() : days[0];
  }

  function openNew(dateIso: string, startTime: string) {
    const end = Math.min(
      timeToMinutes(startTime) + 60,
      settings.endHour * 60,
    );
    setEditor({
      blockDate: dateIso,
      startTime,
      endTime: minutesToTime(end),
      availableOnline: false,
      availablePresencial: true,
      title: "",
      note: "",
    });
  }

  function openExisting(block: AvailabilityBlock) {
    setEditor({
      id: block.id,
      blockDate: block.blockDate,
      startTime: block.startTime,
      endTime: block.endTime,
      availableOnline: block.availableOnline,
      availablePresencial: block.availablePresencial,
      title: block.title,
      note: block.note,
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarRange className="h-5 w-5 text-muted-foreground" aria-hidden />
          <h1 className="text-xl font-semibold tracking-tight">
            Panel de agenda
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-card-muted"
          >
            <Eye className="h-4 w-4" aria-hidden /> Ver público
          </Link>
          <ThemeToggle />
          {userControl}
        </div>
      </header>

      {(isDemo || !allowlistConfigured) && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2.5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            {isDemo
              ? "Modo demo: sin Clerk ni base de datos. Los cambios se guardan en un archivo local (.data/) solo para pruebas."
              : "No configuraste ADMIN_EMAILS: cualquier cuenta que inicie sesión podrá editar. Define tu correo en las variables de entorno para restringirlo."}
          </span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <WeekSwitcher weekStart={weekStart} label={weekRangeLabel} />
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setShowSettings((v) => !v)}
          >
            <Settings2 className="h-4 w-4" aria-hidden /> Configuración
          </Button>
          <Button onClick={() => openNew(defaultDay(), `${String(settings.startHour).padStart(2, "0")}:00`)}>
            <Plus className="h-4 w-4" aria-hidden /> Agregar bloque
          </Button>
        </div>
      </div>

      {showSettings && (
        <section className="mb-5 rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Configuración de la agenda
          </h2>
          <SettingsForm settings={settings} onSaved={refresh} />
        </section>
      )}

      <WeekCalendar
        days={days}
        blocks={blocks}
        startHour={settings.startHour}
        endHour={settings.endHour}
        showTitle
        editable
        onSelectBlock={openExisting}
        onSelectSlot={openNew}
      />

      <section className="mt-5 rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Horas de disponibilidad esta semana
        </h2>
        <AvailabilityStats days={days} blocks={blocks} />
      </section>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Toca un hueco para crear un bloque · toca un bloque para editarlo.
      </p>

      <BlockEditor value={editor} onClose={() => setEditor(null)} onSaved={refresh} />
    </main>
  );
}
