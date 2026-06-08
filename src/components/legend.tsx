import { Monitor, MapPin } from "lucide-react";
import { type AvailabilityStatus } from "@/lib/domain/block";
import { EMPTY_STATE_META, type EmptyState } from "@/lib/domain/settings";

const ITEMS: { status: AvailabilityStatus; label: string }[] = [
  { status: "both", label: "Online + presencial" },
  { status: "online", label: "Solo online" },
  { status: "presencial", label: "Solo presencial" },
  { status: "busy", label: "Ocupado" },
];

export function Legend({ emptyState }: { emptyState: EmptyState }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {ITEMS.map((item) => (
        <span key={item.status} className="inline-flex items-center gap-1.5">
          <span
            data-status={item.status}
            className="cal-block inline-block h-3.5 w-3.5 rounded-[5px] p-0"
          >
            <span className="cal-accent block h-full w-full rounded-[4px]" />
          </span>
          {item.label}
        </span>
      ))}

      <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden />

      <span className="inline-flex items-center gap-1.5">
        <Monitor className="h-3.5 w-3.5" aria-hidden /> online
        <span className="text-muted-foreground/50">·</span>
        <MapPin className="h-3.5 w-3.5" aria-hidden /> presencial
      </span>

      <span className="inline-flex items-center gap-1.5">
        <span className="text-muted-foreground/50">·</span>
        Espacio libre: {EMPTY_STATE_META[emptyState].toLowerCase()}
      </span>
    </div>
  );
}
