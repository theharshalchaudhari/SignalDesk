import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validMonitorUrl } from "./monitor-url.js";

describe("validMonitorUrl", () => {
  it("allows the local demo APIs only in development", () => {
    assert.equal(
      validMonitorUrl("http://localhost:4003/health", "development"),
      true,
    );
    assert.equal(
      validMonitorUrl("http://127.0.0.1:4004/health", "development"),
      true,
    );
    assert.equal(
      validMonitorUrl("http://localhost:4003/health", "production"),
      false,
    );
  });

  it("rejects other loopback and private network targets", () => {
    assert.equal(
      validMonitorUrl("http://localhost:4000/health", "development"),
      false,
    );
    assert.equal(
      validMonitorUrl("http://192.168.1.10/health", "development"),
      false,
    );
    assert.equal(
      validMonitorUrl("http://[::1]:4003/health", "development"),
      false,
    );
  });

  it("accepts public HTTP(S) URLs without embedded credentials", () => {
    assert.equal(
      validMonitorUrl("https://status.example.com/health", "production"),
      true,
    );
    assert.equal(
      validMonitorUrl("https://user:password@example.com/health", "production"),
      false,
    );
  });
});
