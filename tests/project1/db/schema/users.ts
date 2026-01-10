import { sqliteTable, integer, varchar } from "drizzle-orm/sqlite-core"

export const users = sqliteTable('users', {
  id: integer(),
  name: varchar(),
});
