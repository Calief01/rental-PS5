import {
  date,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const consoles = pgTable("consoles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  model: text("model").notNull().default("PS5 Standard"),
  serialNumber: text("serial_number"),
  status: text("status").notNull().default("available"), // available | rented | maintenance
  condition: text("condition").notNull().default("good"), // excellent | good | fair | poor
  dailyRate: numeric("daily_rate", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const rentals = pgTable("rentals", {
  id: serial("id").primaryKey(),
  consoleId: integer("console_id").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: text("status").notNull().default("active"), // active | returned | overdue
  totalPrice: numeric("total_price", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  deposit: numeric("deposit", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Console = typeof consoles.$inferSelect
export type Rental = typeof rentals.$inferSelect
