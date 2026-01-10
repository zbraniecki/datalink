import { describe, test, expect, afterEach } from "bun:test";
import { DatalinkServer } from "../src/index";

describe("Instantiate a server", () => {
  test("basic functionality", () => {
    let server = new DatalinkServer();
    server.start();
  });
});
