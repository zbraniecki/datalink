import { sleep, type ServerWebSocket } from "bun";
import { newWebSocketRpcSession, RpcTarget } from "capnweb";
import { ManagedServer, type RpcLifecycle, type Context } from "capnweb-conmgr";
import pino from "pino";

const log = pino({ name: "datalink-server", level: process.env.DATALINK_LOG_LEVEL || "error" });


// function broadcastToAll(method: string, ...args: unknown[]): void {
//   for (const client of clients) {
//     try {
//       client[method](...args);
//     } catch {
//       // Client may have disconnected
//     }
//   }
// }

// function notifyClientCount(): void {
//   broadcastToAll("updateClientCount", clients.size);
// }

class MyApi extends RpcTarget implements RpcLifecycle {
  hello(name: string): string {
    log.debug({ name }, "hello called");
    return `Hello, ${name}!`;
  }

  async add(a: number, b: number): Promise<number> {
    log.debug({ a, b }, "add called");
    await sleep(2000);
    return a + b;
  }

  broadcast(message: string): void {
    // log.info({ message, clientCount: clients.size }, "broadcasting message");
    // broadcastToAll("onBroadcast", message);
  }

  onConnect(context: Context): void {
    for (let client of context.clients) {
      client["updateClientCount"](context.clients.size + 1);
    }
    console.log("client connected");
  }
  
  onDisconnect(context: Context, code: number, reason: string): void {
    for (let client of context.clients) {
      client["updateClientCount"](context.clients.size);
    }
    console.log("client disconnected", code, reason);
  }
}

let server = new ManagedServer(MyApi);
server.run();