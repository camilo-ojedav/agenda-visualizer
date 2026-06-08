import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Legend } from "@/components/legend";
import { ThemeToggle } from "@/components/theme-toggle";
import { WeekCalendar } from "@/components/week-calendar";
import { listBlocksInRange } from "@/lib/db/blocks-repository";
import { getSettings } from "@/lib/db/settings-repository";
import { publicWeekStart } from "@/lib/domain/agenda";
import { formatWeekRange, weekDays } from "@/lib/time/week";

export const dynamic = "force-dynamic";

export default async function PublicPage() {
  const settings = await getSettings();
  const weekStart = publicWeekStart(settings);
  const days = weekDays(weekStart, settings.showWeekends);
  const blocks = await listBlocksInRange(weekStart, days[days.length - 1]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {settings.siteTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatWeekRange(weekStart)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/admin"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-card-muted"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden /> Admin
          </Link>
        </div>
      </header>

      <div className="mb-4">
        <Legend emptyState={settings.defaultEmptyState} />
      </div>

      <WeekCalendar
        days={days}
        blocks={blocks}
        startHour={settings.startHour}
        endHour={settings.endHour}
        showTitle={false}
      />

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Vista de solo lectura · Zona horaria de Chile
      </p>
    </main>
  );
}
