import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Cada bloque es una franja horaria en una fecha concreta con dos dimensiones
 * de disponibilidad independientes: online y presencial.
 */
export const availabilityBlocks = pgTable(
  "availability_blocks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    blockDate: date("block_date", { mode: "string" }).notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    availableOnline: boolean("available_online").notNull().default(false),
    availablePresencial: boolean("available_presencial")
      .notNull()
      .default(false),
    // Solo para uso interno del admin: NO se muestra en la vista pública.
    title: text("title").notNull().default(""),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", {
      mode: "string",
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", {
      mode: "string",
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("availability_blocks_date_idx").on(table.blockDate)],
);

/** Configuración global de la agenda (fila única, id = "global"). */
export const agendaSettings = pgTable("agenda_settings", {
  id: text("id").primaryKey(),
  siteTitle: text("site_title").notNull().default("Mi agenda"),
  weekMode: text("week_mode").notNull().default("current"),
  pinnedWeekStart: date("pinned_week_start", { mode: "string" }),
  startHour: integer("start_hour").notNull().default(8),
  endHour: integer("end_hour").notNull().default(21),
  showWeekends: boolean("show_weekends").notNull().default(true),
  defaultEmptyState: text("default_empty_state").notNull().default("online"),
  updatedAt: timestamp("updated_at", {
    mode: "string",
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
});
