/**
 * Describe the errors that the dashboard shows.
 *
 * `hass.callWS` does not reject with an `Error`: a command that Home Assistant refuses rejects with `{ code, message }`, and a command
 * whose connection closed before the answer rejects with the whole result message,
 * `{ type: "result", success: false, error: { code: 3, message: "Connection lost" } }` (`ERR_CONNECTION_LOST` of
 * `home-assistant-js-websocket`). `String(error)` turns both into `[object Object]`.
 */

/** The code of `home-assistant-js-websocket` for a connection that closed before the answer. */
export const CONNECTION_LOST_CODE = 3;

/** The message of `home-assistant-js-websocket` for a connection that closed before the answer. */
const CONNECTION_LOST_MESSAGE = "Connection lost";

/** A wait that the dashboard stopped: the connection is treated as lost, the result of the command is unknown. */
export class ConnectionLostError extends Error {
  constructor(message = "No answer from Home Assistant") {
    super(message);
    this.name = "ConnectionLostError";
  }
}

/** What is known about an error. */
export interface ErrorDescription {
  /** The message of the error, when it has one. */
  readonly message: string | undefined;
  /** Whether the connection to Home Assistant closed before the answer: the result of the command is unknown. */
  readonly connectionLost: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const textOf = (value: unknown): string | undefined => (typeof value === "string" && value !== "" ? value : undefined);

/** Whether a code and a message are those of a lost connection. */
const isConnectionLost = (code: unknown, message: string | undefined): boolean => code === CONNECTION_LOST_CODE || message === CONNECTION_LOST_MESSAGE;

/**
 * Describe an error, whatever was thrown or rejected.
 *
 * @param error - An `Error`, the `{ code, message }` of a refused command, the result message of a lost connection, a string, or
 * anything else.
 */
export function describeError(error: unknown): ErrorDescription {
  if (error instanceof Error) {
    const message = textOf(error.message);
    return { message, connectionLost: error instanceof ConnectionLostError || message === CONNECTION_LOST_MESSAGE };
  }
  if (typeof error === "string") {
    return { message: textOf(error), connectionLost: error === CONNECTION_LOST_MESSAGE };
  }
  if (!isRecord(error)) {
    return { message: undefined, connectionLost: false };
  }
  const nested = error["error"];
  if (isRecord(nested)) {
    const message = textOf(nested["message"]);
    return { message, connectionLost: isConnectionLost(nested["code"], message) };
  }
  const message = textOf(error["message"]);
  return { message, connectionLost: isConnectionLost(error["code"], message) };
}

/**
 * A readable text for an error that has no translated text of its own: its message, else the error in JSON, never `[object Object]`.
 *
 * @param error - What was thrown or rejected.
 */
export function errorText(error: unknown): string {
  const message = describeError(error).message;
  if (message !== undefined) {
    return message;
  }
  if (isRecord(error)) {
    try {
      return JSON.stringify(error);
    } catch {
      return "Unknown error";
    }
  }
  return error === undefined || error === null || error === "" ? "Unknown error" : String(error);
}

/**
 * Wait for a promise, at most a given time. After that time, reject with a `ConnectionLostError`; the promise may still settle later.
 *
 * @param promise - What to wait for.
 * @param timeout - The longest wait, in milliseconds.
 */
export function withTimeout<Value>(promise: Promise<Value>, timeout: number): Promise<Value> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new ConnectionLostError()), timeout);
  });
  return Promise.race([promise, expired]).finally(() => clearTimeout(timer));
}
