import { afterEach, describe, expect, it, vi } from "vitest";

import { ConnectionLostError, describeError, errorText, withTimeout } from "../src/errors.ts";

/** What `home-assistant-js-websocket` rejects with when the socket closes before the answer. */
const CONNECTION_LOST = { type: "result", success: false, error: { code: 3, message: "Connection lost" } };

describe("describeError", () => {
  it("reads the message of an Error", () => {
    expect(describeError(new Error("boom"))).toEqual({ message: "boom", connectionLost: false });
  });

  it("reads the message of a command refused by Home Assistant", () => {
    expect(describeError({ code: "not_found", message: "Entry not found" })).toEqual({ message: "Entry not found", connectionLost: false });
  });

  it("recognizes a lost connection", () => {
    expect(describeError(CONNECTION_LOST)).toEqual({ message: "Connection lost", connectionLost: true });
  });

  it("recognizes a lost connection by its code or by its message", () => {
    expect(describeError({ code: 3, message: "Socket closed" }).connectionLost).toBe(true);
    expect(describeError({ error: { code: "other", message: "Connection lost" } }).connectionLost).toBe(true);
    expect(describeError(new Error("Connection lost")).connectionLost).toBe(true);
  });

  it("treats a wait that the dashboard stopped as a lost connection", () => {
    expect(describeError(new ConnectionLostError()).connectionLost).toBe(true);
  });

  it("takes a string as the message", () => {
    expect(describeError("plain")).toEqual({ message: "plain", connectionLost: false });
  });

  it("has no message for anything else", () => {
    expect(describeError({ code: 7 })).toEqual({ message: undefined, connectionLost: false });
    expect(describeError(undefined)).toEqual({ message: undefined, connectionLost: false });
    expect(describeError(42)).toEqual({ message: undefined, connectionLost: false });
  });
});

describe("errorText", () => {
  it("never gives [object Object]", () => {
    expect(errorText(CONNECTION_LOST)).toBe("Connection lost");
    expect(errorText({ code: 7 })).toBe('{"code":7}');
    expect(errorText(undefined)).toBe("Unknown error");
    expect(errorText(42)).toBe("42");
  });
});

describe("withTimeout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("gives the value of a promise that settles in time", async () => {
    await expect(withTimeout(Promise.resolve("done"), 1000)).resolves.toBe("done");
  });

  it("rejects with a lost connection when the wait is too long", async () => {
    vi.useFakeTimers();
    const waiting = withTimeout(new Promise(() => undefined), 1000);
    const checked = expect(waiting).rejects.toBeInstanceOf(ConnectionLostError);
    await vi.advanceTimersByTimeAsync(1000);
    await checked;
  });
});
