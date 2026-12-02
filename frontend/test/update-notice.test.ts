// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { shell } from "../src/shell-translations.ts";
import { NOTIFICATION_EVENT, UPDATE_TOAST_ID, announceUpdate, resetAnnouncedUpdates } from "../src/update-notice.ts";
import type { UpdateToast } from "../src/update-notice.ts";
import { DASHBOARD_VERSION } from "../src/version.ts";

const listeners: EventListener[] = [];

/** An element in the page, and the toasts that reach the document. */
function setup() {
  const host = document.createElement("div");
  const inner = host.attachShadow({ mode: "open" }).appendChild(document.createElement("span"));
  document.body.append(host);
  const toasts: UpdateToast[] = [];
  const listener: EventListener = (event) => toasts.push((event as CustomEvent<UpdateToast>).detail);
  document.addEventListener(NOTIFICATION_EVENT, listener);
  listeners.push(listener);
  return { host, inner, toasts };
}

beforeEach(async () => {
  resetAnnouncedUpdates();
  await shell.setLanguage("en");
});

afterEach(() => {
  listeners.splice(0).forEach((listener) => document.removeEventListener(NOTIFICATION_EVENT, listener));
  document.body.innerHTML = "";
});

describe("the update notice", () => {
  it("shows nothing when the server runs the version of the page", () => {
    const { host, toasts } = setup();
    expect(announceUpdate(host, DASHBOARD_VERSION)).toBe(false);
    expect(toasts).toEqual([]);
  });

  it("asks Home Assistant for a toast that stays, names the version and offers to reload", () => {
    const { inner, toasts } = setup();
    // The event leaves the shadow root of the panel, as the panel fires it from inside Home Assistant.
    expect(announceUpdate(inner, "9.9.9", { current: "1.0.0" })).toBe(true);
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({ id: UPDATE_TOAST_ID, duration: -1, dismissable: true, action: { text: "Reload" } });
    expect(toasts[0]?.message).toBe("Version 9.9.9 of the Versatile Thermostat dashboard is installed. Reload the page to use it.");
  });

  it("reloads the page only when the user chooses the action", () => {
    const { host, toasts } = setup();
    const reload = vi.fn();
    announceUpdate(host, "9.9.9", { current: "1.0.0", reload });
    expect(reload).not.toHaveBeenCalled();
    toasts[0]?.action.action();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("announces a version once per page, and another version again", () => {
    const { host, toasts } = setup();
    announceUpdate(host, "9.9.9", { current: "1.0.0" });
    expect(announceUpdate(host, "9.9.9", { current: "1.0.0" })).toBe(false);
    expect(toasts).toHaveLength(1);
    expect(announceUpdate(host, "9.9.10", { current: "1.0.0" })).toBe(true);
    expect(toasts.map((toast) => toast.message)).toEqual([expect.stringContaining("9.9.9"), expect.stringContaining("9.9.10")]);
  });

  it("waits for an element in the page, whose event can reach Home Assistant", () => {
    const { toasts } = setup();
    const detached = document.createElement("div");
    expect(announceUpdate(detached, "9.9.9", { current: "1.0.0" })).toBe(false);
    const { host } = setup();
    expect(announceUpdate(host, "9.9.9", { current: "1.0.0" })).toBe(true);
    expect(toasts).toHaveLength(1);
  });

  it("speaks the language of the user", async () => {
    const { host, toasts } = setup();
    await shell.setLanguage("fr");
    announceUpdate(host, "9.9.9", { current: "1.0.0" });
    expect(toasts[0]?.message).toBe("La version 9.9.9 du dashboard Versatile Thermostat est installée. Rechargez la page pour l'utiliser.");
    expect(toasts[0]?.action.text).toBe("Recharger");
  });
});
