import { sleep } from "bun";
import { RpcTarget } from "capnweb";
import { ManagedClient, type RpcLifecycle } from "capnweb-conmgr";
import pino from "pino";

const log = pino({ name: "datalink-client", level: process.env.DATALINK_LOG_LEVEL || "error" });

class ClientHandler extends RpcTarget implements RpcLifecycle {
  updateClientCount(count: number): void {
    console.log("CLIENT COUNT UPDATED", count);
    log.info({ count }, "client count updated");
  }

  onBroadcast(message: string): void {
    log.info({ message }, "broadcast received");
  }
}

const client = new ManagedClient("ws://localhost:3000/api", ClientHandler);

await client.connect();