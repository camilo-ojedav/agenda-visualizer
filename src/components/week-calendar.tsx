"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import {
  minutesToTime,
  timeToMinutes,
  type AvailabilityBlock as Block,
} from "@/lib/domain/block";
import {
  formatWeekday,
  formatDayNumber,
  isToday,
  todayIso,
} from "@/lib/time/week";
import { cn } from "@/lib/utils";
import { AvailabilityBlock } from "./availability-block";

const HOUR_HEIGHT = 56;
const MIN_BLOCK_HEIGHT = 24;
const SNAP_MINUTES = 30;

type Props = {
  days: string[];
  blocks: Block[];
  startHour: number;
  endHour: number;
  showTitle: boolean;
  editable?: boolean;
  onSelectBlock?: (block: Block) => void;
  onSelectSlot?: (dateIso: string, startTime: string) => void;
};

type Placed = { block: Block; top: number; height: number; lane: number; lanes: number };

export function WeekCalendar({
  days,
  blocks,
  startHour,
  endHour,
  showTitle,
  editable = false,
  onSelectBlock,
  onSelectSlot,
}: Props) {
  const hours = useMemo(
    () => Array.from({ length: endHour - startHour }, (_, i) => startHour + i),
    [startHour, endHour],
  );
  const gridHeight = (endHour - startHour) * HOUR_HEIGHT;

  const blocksByDay = useMemo(() => {
    const map = new Map<string, Block[]>();
    for (const day of days) map.set(day, []);
    for (const block of blocks) {
      const list = map.get(block.blockDate);
      if (list) list.push(block);
    }
    return map;
  }, [blocks, days]);

  const today = todayIso();
  const initialDay = days.includes(today) ? today : days[0];
  const [mobileDay, setMobileDay] = useState(initialDay);

  function layout(dayBlocks: Block[]): Placed[] {
    const sorted = [...dayBlocks].sort(
      (a, b) =>
        timeToMinutes(a.startTime) - timeToMinutes(b.startTime) ||
        timeToMinutes(a.endTime) - timeToMinutes(b.endTime),
    );
    const laneEnds: number[] = [];
    const items = sorted.map((block) => {
      const start = timeToMinutes(block.startTime);
      const end = timeToMinutes(block.endTime);
      let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(end);
      } else {
        laneEnds[lane] = end;
      }
      return { block, start, end, lane };
    });
    const lanes = Math.max(1, laneEnds.length);
    return items
      .map(({ block, start, end, lane }) => {
        const rawTop = ((start - startHour * 60) / 60) * HOUR_HEIGHT;
        const rawBottom = ((end - startHour * 60) / 60) * HOUR_HEIGHT;
        const top = Math.max(0, rawTop);
        const height = Math.max(
          MIN_BLOCK_HEIGHT,
          Math.min(rawBottom, gridHeight) - top,
        );
        return { block, top, height, lane, lanes };
      })
      .filter((item) => item.height > 0 && item.top < gridHeight);
  }

  function handleColumnClick(
    event: React.MouseEvent<HTMLButtonElement>,
    dayIso: string,
  ) {
    if (!editable || !onSelectSlot) return;
    const offsetY = event.nativeEvent.offsetY;
    const minutes = startHour * 60 + (offsetY / HOUR_HEIGHT) * 60;
    const snapped =
      Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
    const clamped = Math.min(
      Math.max(snapped, startHour * 60),
      endHour * 60 - SNAP_MINUTES,
    );
    onSelectSlot(dayIso, minutesToTime(clamped));
  }

  return (
    <div className="rounded-2xl border border-border bg-card">
      {/* ---------- Escritorio ---------- */}
      <div className="hidden md:block">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `4rem repeat(${days.length}, minmax(0, 1fr))`,
          }}
        >
          {/* Encabezados */}
          <div className="border-b border-border" />
          {days.map((day) => (
            <DayHeader key={day} day={day} highlight={isToday(day)} />
          ))}

          {/* Columna de horas */}
          <div className="relative" style={{ height: gridHeight }}>
            {hours.map((hour) => (
              <div
                key={hour}
                className="absolute -translate-y-1/2 pr-2 text-right text-[11px] tabular-nums text-muted-foreground"
                style={{ top: (hour - startHour) * HOUR_HEIGHT, right: 0 }}
              >
                {String(hour).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Columnas de días */}
          {days.map((day) => {
            const placed = layout(blocksByDay.get(day) ?? []);
            return (
              <div
                key={day}
                className={cn(
                  "relative border-l border-border",
                  isToday(day) && "bg-card-muted/40",
                )}
                style={{ height: gridHeight }}
              >
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="absolute inset-x-0 border-t border-border/60"
                    style={{ top: (hour - startHour) * HOUR_HEIGHT }}
                  />
                ))}

                {editable ? (
                  <button
                    type="button"
                    aria-label="Agregar bloque"
                    onClick={(event) => handleColumnClick(event, day)}
                    className="absolute inset-0 z-0 cursor-cell"
                  />
                ) : null}

                {placed.map(({ block, top, height, lane, lanes }) => {
                  const width = 100 / lanes;
                  return (
                    <div
                      key={block.id}
                      className="absolute z-10 px-0.5"
                      style={{
                        top,
                        height,
                        left: `${lane * width}%`,
                        width: `${width}%`,
                      }}
                    >
                      <AvailabilityBlock
                        block={block}
                        showTitle={showTitle}
                        dense={height < 56}
                        onClick={
                          editable && onSelectBlock
                            ? () => onSelectBlock(block)
                            : undefined
                        }
                        className="h-full"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------- Móvil ---------- */}
      <div className="md:hidden">
        <div className="flex gap-1.5 overflow-x-auto border-b border-border p-3">
          {days.map((day) => {
            const active = day === mobileDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setMobileDay(day)}
                className={cn(
                  "flex min-w-12 flex-col items-center rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-card-muted",
                  !active && isToday(day) && "ring-1 ring-ring",
                )}
              >
                <span className="capitalize">{formatWeekday(day)}</span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatDayNumber(day)}
                </span>
              </button>
            );
          })}
        </div>

        <MobileDayList
          day={mobileDay}
          blocks={(blocksByDay.get(mobileDay) ?? []).slice().sort(
            (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
          )}
          showTitle={showTitle}
          editable={editable}
          startHour={startHour}
          onSelectBlock={onSelectBlock}
          onSelectSlot={onSelectSlot}
        />
      </div>
    </div>
  );
}

function DayHeader({ day, highlight }: { day: string; highlight: boolean }) {
  return (
    <div className="border-b border-border px-2 py-3 text-center">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        <span className="capitalize">{formatWeekday(day)}</span>
      </div>
      <div
        className={cn(
          "mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
          highlight ? "bg-primary text-primary-foreground" : "text-foreground",
        )}
      >
        {formatDayNumber(day)}
      </div>
    </div>
  );
}

function MobileDayList({
  day,
  blocks,
  showTitle,
  editable,
  startHour,
  onSelectBlock,
  onSelectSlot,
}: {
  day: string;
  blocks: Block[];
  showTitle: boolean;
  editable: boolean;
  startHour: number;
  onSelectBlock?: (block: Block) => void;
  onSelectSlot?: (dateIso: string, startTime: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 p-3">
      {blocks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
          Sin bloques marcados este día.
        </p>
      ) : (
        blocks.map((block) => (
          <AvailabilityBlock
            key={block.id}
            block={block}
            showTitle={showTitle}
            onClick={
              editable && onSelectBlock ? () => onSelectBlock(block) : undefined
            }
          />
        ))
      )}

      {editable && onSelectSlot ? (
        <button
          type="button"
          onClick={() =>
            onSelectSlot(day, `${String(startHour).padStart(2, "0")}:00`)
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-card-muted"
        >
          <Plus className="h-4 w-4" aria-hidden /> Agregar bloque
        </button>
      ) : null}
    </div>
  );
}
