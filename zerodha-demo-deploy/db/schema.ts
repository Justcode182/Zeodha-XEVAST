import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const sessions = sqliteTable("demo_sessions", {
  id: text().primaryKey(),
  expiresAt: integer("expires_at").notNull(),
}, (table) => [index("demo_sessions_expiry").on(table.expiresAt)]);

export const orders = sqliteTable("demo_orders", {
  id: text().primaryKey(),
  sessionId: text("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  name: text().notNull(),
  qty: integer().notNull(),
  pricePaise: integer("price_paise").notNull(),
  mode: text().notNull(),
  timestamp: text().notNull(),
}, (table) => [index("demo_orders_session_time").on(table.sessionId, table.timestamp)]);

export const transactions = sqliteTable("demo_transactions", {
  id: text().primaryKey(),
  sessionId: text("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  amountPaise: integer("amount_paise").notNull(),
  timestamp: text().notNull(),
}, (table) => [index("demo_transactions_session_time").on(table.sessionId, table.timestamp)]);
