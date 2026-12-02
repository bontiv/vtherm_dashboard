/**
 * Offer to reload the page when the server runs another version of the dashboard than the page.
 *
 * After an update, Home Assistant restarts but the browser keeps the bundle that it loaded: the panel element is already defined, so the
 * new module cannot replace it until the page is reloaded. The dashboard shows the toast of Home Assistant with a Reload action, as HACS
 * did for the cards that it updated. It never reloads the page by itself.
 */

import { t } from "./shell-translations.ts";
import { DASHBOARD_VERSION } from "./version.ts";

/** The event that asks Home Assistant to show a toast. */
export const NOTIFICATION_EVENT = "hass-notification";

/** The identifier of the toast, so that Home Assistant replaces it instead of stacking a second one. */
export const UPDATE_TOAST_ID = "vtherm-dashboard-update";

/** The toast that Home Assistant shows, as its `hass-notification` event expects it. */
export interface UpdateToast {
  readonly id: string;
  readonly message: string;
  readonly action: { readonly text: string; readonly action: () => void };
  /** `-1` keeps the toast until the user closes it or chooses the action. */
  readonly duration: number;
  readonly dismissable: boolean;
}

/** What the announce can be given. */
export interface AnnounceOptions {
  /** Reload the page. The default is `location.reload()`: the URLs of the modules carry the version, so no cache must be purged. */
  readonly reload?: () => void;
  /** The version that runs in the page. The default is the version of this bundle. */
  readonly current?: string;
}

/**
 * The versions already announced in this page. The module is evaluated once per page, so the set survives the panel elements that Home
 * Assistant destroys and creates again when the user leaves the dashboard and comes back.
 */
const announced = new Set<string>();

const reloadPage = (): void => window.location.reload();

/**
 * Show the toast of Home Assistant when the server runs another version than the page, once per version and per page.
 *
 * @param host - The element that fires the event. It must be in the page, so that the event reaches Home Assistant.
 * @param serverVersion - The version of the dashboard that the server reports.
 * @param options - The way to reload the page, and the version that runs in the page.
 * @returns Whether the toast was asked for.
 */
export function announceUpdate(host: HTMLElement, serverVersion: string, options: AnnounceOptions = {}): boolean {
  const current = options.current ?? DASHBOARD_VERSION;
  if (serverVersion === "" || serverVersion === current || announced.has(serverVersion) || !host.isConnected) {
    return false;
  }
  announced.add(serverVersion);
  const reload = options.reload ?? reloadPage;
  const toast: UpdateToast = {
    id: UPDATE_TOAST_ID,
    message: t("update.available", { version: serverVersion }),
    action: { text: t("update.reload"), action: () => reload() },
    duration: -1,
    dismissable: true,
  };
  host.dispatchEvent(new CustomEvent<UpdateToast>(NOTIFICATION_EVENT, { detail: toast, bubbles: true, composed: true }));
  return true;
}

/** Forget the versions already announced. For the tests only. */
export function resetAnnouncedUpdates(): void {
  announced.clear();
}
