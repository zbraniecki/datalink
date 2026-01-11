import { ManagedServer } from "capnweb-conmgr";
import { RpcTarget } from "capnweb";

export interface UpsertItem {
  table: string;
  entry: any;
}

export interface UpsertItemResult {
  status: "success" | "failure";
  id?: string;
}

export interface DatalinkServerApi {
  ping(): boolean;
  add(a: number, b: number): number;
  upsert(entries: UpsertItem[]): UpsertItemResult[];
}

export class DatalinkServerImpl extends RpcTarget implements DatalinkServerApi {
  #ctx: any;
  #clients: any;

  constructor(clients: any, ctx: any) {
    super();
    this.#clients = clients;
    this.#ctx = ctx;
  }

  ping(): boolean {
    return true;
  }

  add(a: number, b: number): number {
    return a + b;
  }

  async upsert(items: UpsertItem[]): UpsertItemResult[] {
    const result = [];
    for (const item of items) {
      result.push({
        status: "success",
        id: Bun.randomUUIDv7(),
      });
      this.#ctx.db.insert(this.#ctx.schema.users).values(item.entry).run();
    }
    for (const cl of this.#clients) {
      const _result = await cl.data.rpc.api.upsert(items);
    }
    return result;
  }
}

export class DatalinkServer {
  schema: any;
  db: any;
  #server: ManagedServer;

  constructor(schema: any, db: any) {
    this.schema = schema;
    this.db = db;
    this.#server = new ManagedServer(DatalinkServerImpl, {
      port: 4000,
      ctx: this,
    });
  }

  async start() {
    await this.#server.start();
  }

  async stop() {
    await this.#server.stop(true);
  }
}
