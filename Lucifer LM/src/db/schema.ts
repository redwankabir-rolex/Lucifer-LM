import { pgTable, uuid, varchar, text, timestamp, integer, real, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const clonedModels = pgTable("cloned_models", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  sourceModel: varchar("source_model", { length: 120 }).notNull(),
  description: text("description").default(""),
  systemPrompt: text("system_prompt").default(""),
  tone: varchar("tone", { length: 80 }).default("Solemn & Precise"),
  structure: varchar("structure", { length: 80 }).default("Structured Chapters"),
  persona: text("persona").default(""),
  workflow: jsonb("workflow").default({}),
  temperature: real("temperature").default(0.7),
  maxTokens: integer("max_tokens").default(1024),
  status: varchar("status", { length: 40 }).default("attached"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const generations = pgTable("generations", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  modelId: uuid("model_id").notNull().references(() => clonedModels.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  output: text("output").notNull(),
  tokens: integer("tokens").default(0),
  latencyMs: integer("latency_ms").default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
