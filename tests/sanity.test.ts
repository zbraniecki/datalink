import { Database } from "bun:sqlite";
import { describe, test, expect, afterEach, beforeEach } from "bun:test";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { DatalinkServer, DatalinkClient } from "../src/index";
import { schema } from "./project1/db/schema";

describe("Instantiate a server", () => {
  let sqlite: Database;
  let db: BunSQLiteDatabase<typeof schema>;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });

    sqlite.run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT
      )
    `);

    db.insert(schema.users).values({ name: "Alice", email: "alice@example.com" }).run();
  });

  afterEach(() => {
    sqlite.close();
  });

  test("basic functionality", async () => {
    const server = new DatalinkServer(schema, db);

    await server.start();

    const client = new DatalinkClient(`ws://localhost:4000/api`);
    const client2 = new DatalinkClient(`ws://localhost:4000/api`);

    await client.connect();
    await client2.connect();

    const _result = await client.upsert([
      { table: "users", entry: { name: "John", email: "john@example.com" } },
    ]);

    const _result2 = await client2.upsert([
      { table: "users", entry: { name: "Mary", email: "mary@example.com" } },
    ]);

    expect(client.users_db.size, 2);
    expect(client2.users_db.size, 2);

    await client.disconnect();
    await client2.disconnect();
    await server.stop();

    {
      const result = db.select().from(schema.users).all();
      expect(result).toHaveLength(3);
    }
  });
});
