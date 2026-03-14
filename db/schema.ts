import { integer, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

export const fileTable = pgTable("files", {
  id: serial('id').primaryKey(),
  file_name: varchar('file_name', { length: 255 }).notNull(),
  file_key: varchar('file_key', { length: 255 }).notNull().unique(),
  created_at: timestamp('created_at').defaultNow(),
});
export type FileModel = typeof fileTable.$inferSelect