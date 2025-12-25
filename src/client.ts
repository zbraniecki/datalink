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

let result = await client.call("add", [Number(12), Number(13)], { timeout: 3000 });

log.info({ iteration: 1, result }, "add response");
await client.disconnect();
console.log("disconnected!");

await sleep(2000);

await client.connect();

let result2 = await client.call("add", [Number(23), Number(110)], { timeout: 3000 });

log.info({ iteration: 2, result2 }, "add response");
await client.disconnect();
console.log("disconnected!");