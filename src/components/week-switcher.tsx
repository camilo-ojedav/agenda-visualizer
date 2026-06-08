"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addDaysIso, todayIso, weekStartIso } from "@/lib/time/week";

export function WeekSwitcher({
  weekStart,
  label,
}: {
  weekStart: string;
  label: string;
}) {
  const router = useRouter();
  const params = useSearchParams();

  function go(week: string) {
    const next = new URLSearchParams(params.toString());
    next.set("week", week);
    router.push(`/admin?${next.toString()}`);
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="secondary"
        size="icon"
        onClick={() => go(addDaysIso(weekStart, -7))}
        aria-label="Semana anterior"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </Button>
      <button
        type="button"
        onClick={() => go(weekStartIso(todayIso()))}
        title="Ir a la semana actual"
        className="min-w-44 rounded-lg px-2 py-1 text-center text-sm font-medium transition-colors hover:bg-card-muted"
      >
        {label}
      </button>
      <Button
        variant="secondary"
        size="icon"
        onClick={() => go(addDaysIso(weekStart, 7))}
        aria-label="Semana siguiente"
      >
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Button>
    </div>
  );
}
