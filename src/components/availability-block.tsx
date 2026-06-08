import type { CSSProperties } from "react";
import { Lock, MapPin, Monitor } from "lucide-react";
import {
  deriveStatus,
  STATUS_META,
  type AvailabilityBlock as Block,
} from "@/lib/domain/block";
import { cn } from "@/lib/utils";

type Props = {
  block: Block;
  showTitle: boolean;
  dense?: boolean;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
};

export function AvailabilityBlock({
  block,
  showTitle,
  dense = false,
  onClick,
  className,
  style,
}: Props) {
  const status = deriveStatus(block);
  const isBusy = status === "busy";
  const interactive = Boolean(onClick);

  const content = (
    <>
      <span className="cal-accent pointer-events-none absolute inset-y-0 left-0 w-1" aria-hidden />
      <span className="flex min-w-0 flex-col gap-0.5 pl-2">
        <span className="flex items-center gap-1 text-[11px] font-semibold tabular-nums text-foreground/90">
          {block.startTime}
          <span className="text-muted-foreground">–</span>
          {block.endTime}
        </span>

        {showTitle && block.title ? (
          <span className="truncate text-xs font-medium text-foreground/75">
            {block.title}
          </span>
        ) : null}

        {dense ? (
          <span className="flex items-center gap-1.5">
            {isBusy ? (
              <Lock className="h-3 w-3 text-muted-foreground" aria-hidden />
            ) : (
              <>
                {block.availableOnline ? (
                  <Monitor className="cal-accent-text h-3 w-3" aria-hidden />
                ) : null}
                {block.availablePresencial ? (
                  <MapPin className="cal-accent-text h-3 w-3" aria-hidden />
                ) : null}
              </>
            )}
          </span>
        ) : (
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            {isBusy ? (
              <Indicator icon={Lock} label={STATUS_META.busy.short} active />
            ) : (
              <>
                <Indicator
                  icon={Monitor}
                  label="Online"
                  active={block.availableOnline}
                />
                <Indicator
                  icon={MapPin}
                  label="Presencial"
                  active={block.availablePresencial}
                />
              </>
            )}
          </span>
        )}
      </span>
    </>
  );

  const classes = cn(
    "cal-block block-in group relative flex w-full overflow-hidden rounded-lg py-1.5 pr-2 text-left",
    interactive && "cursor-pointer transition-shadow hover:shadow-md",
    className,
  );

  if (interactive) {
    return (
      <button
        type="button"
        data-status={status}
        style={style}
        onClick={(event) => {
          event.stopPropagation();
          onClick?.();
        }}
        className={classes}
        title={STATUS_META[status].label}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      data-status={status}
      style={style}
      className={classes}
      title={STATUS_META[status].label}
    >
      {content}
    </div>
  );
}

function Indicator({
  icon: Icon,
  label,
  active,
}: {
  icon: typeof Monitor;
  label: string;
  active: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10px] font-medium",
        active ? "cal-accent-text" : "text-muted-foreground/40",
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {label}
    </span>
  );
}
