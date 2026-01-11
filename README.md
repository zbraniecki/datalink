# datalink

A library for building offline-first persistent applications with bidirectional synchronization between server and clients.

> ⚠️ **Early Prototype**: This library is in early development stages and APIs are highly experimental. Expect significant changes.

> 🥟 **Bun Only**: For now, only [Bun](https://bun.sh) runtime support has been implemented.

## Overview

Datalink enables seamless data synchronization between server and client:

- **Server**: Uses [Drizzle ORM](https://orm.drizzle.team/) to persist data in SQL databases
- **Client**: Uses [Dexie](https://dexie.org/) to persist data in IndexedDB for offline-first capabilities

The library leverages [Cap'n Web](https://github.com/cloudflare/capnweb) for WebSocket-based bidirectional RPC, wrapped in [capnweb-conmgr](../capnweb-conmgr) for automatic connection resumption and healing.

## Features

- **Offline-First** - Client-side persistence allows apps to work without network connectivity
- **Bidirectional Sync** - Changes flow seamlessly between server and all connected clients
- **Connection Resilience** - Built on capnweb-conmgr for automatic reconnection handling
- **SQL Persistence** - Server-side data stored in SQL via Drizzle ORM

## Installation

```bash
bun install datalink
```

## Usage

### Define Your Schema

First, define your Drizzle schema:

```typescript
// db/schema/users.ts
import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer(),
  name: text("name").notNull(),
  email: text("email"),
});

// db/schema/index.ts
import { users } from "./users";

export const schema = { users };
```

### Setting Up the Server

```typescript
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { DatalinkServer } from "datalink";
import { schema } from "./db/schema";

// Initialize SQLite database
const sqlite = new Database(":memory:");
const db = drizzle(sqlite, { schema });

// Create table
sqlite.run(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT
  )
`);

// Start the server
const server = new DatalinkServer(schema, db);
await server.start();

console.log("Datalink server running on port 4000");
```

### Connecting Clients

```typescript
import { DatalinkClient } from "datalink";

const client = new DatalinkClient("ws://localhost:4000/api");
await client.connect();

// Upsert data - syncs to server and other clients
await client.upsert([
  { table: "users", entry: { name: "John", email: "john@example.com" } },
]);

// Local data is available immediately
console.log(client.users_db.get("John"));

// Clean up
await client.disconnect();
```

### Multi-Client Synchronization

Changes made by one client are automatically synchronized to all connected clients:

```typescript
import { DatalinkServer, DatalinkClient } from "datalink";

// Start server
const server = new DatalinkServer(schema, db);
await server.start();

// Connect multiple clients
const client1 = new DatalinkClient("ws://localhost:4000/api");
const client2 = new DatalinkClient("ws://localhost:4000/api");

await client1.connect();
await client2.connect();

// Client 1 adds a user
await client1.upsert([
  { table: "users", entry: { name: "Alice", email: "alice@example.com" } },
]);

// Client 2 adds another user
await client2.upsert([
  { table: "users", entry: { name: "Bob", email: "bob@example.com" } },
]);

// Both clients now have both users in their local stores
console.log(client1.users_db.size); // 2
console.log(client2.users_db.size); // 2

// Server persists all data to SQL
const allUsers = db.select().from(schema.users).all();
console.log(allUsers.length); // 2

// Clean up
await client1.disconnect();
await client2.disconnect();
await server.stop();
```

## Development

### Available Commands

| Command | Description |
|---------|-------------|
| `bun lint` | Run linter |
| `bun format` | Format code |

## License

Licensed under either of [MIT](./LICENSE-MIT) or [Apache-2.0](./LICENSE-APACHE) at your option.
