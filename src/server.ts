import { drizzle } from "drizzle-orm/bun-sqlite";

export class DatalinkServer {
  constructor() {}

  start() {
    const db = drizzle();
  }
}
