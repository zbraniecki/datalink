import { ManagedClient } from "capnweb-conmgr";
import type { UpsertItem, UpsertItemResult } from "capnweb-conmgr/server";
import { RpcTarget } from "capnweb";

interface DatalinkClientApi {
  upsert(entries: UpsertItem[]);
}

export class DatalinkClientImpl extends RpcTarget implements DatalinkClientApi {
  #ctx: any;
  constructor(ctx: any) {
    super();
    this.#ctx = ctx;
  }
  upsert(items: UpsertItem[]) {
    for (const item of items) {
      if (item.table === "users") {
        this.#ctx.users_db.set(item.entry.name, item.entry);
      }
    }
  }
}

export class DatalinkClient {
  #client: ManagedClient;
  users_db: Map<string, any> = new Map();

  constructor(url: string) {
    this.#client = new ManagedClient(url, undefined, {
      clientApi: DatalinkClientImpl,
      ctx: this,
    });
  }

  async connect() {
    await this.#client.connect();
  }

  async disconnect() {
    await this.#client.disconnect();
  }

  async upsert(items: UpsertItem[]): UpsertItemResult[] {
    for (const item of items) {
      if (item.table === "users") {
        // XXX: Use UUID
        this.users_db.set(item.entry.name, item.entry);
      }
    }
    return await this.#client.api.upsert(items);
  }
}
