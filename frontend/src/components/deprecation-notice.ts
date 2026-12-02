/**
 * The notice of a feature of the core of Versatile Thermostat that a plugin replaces: a warning with its text and a link to the page of
 * the replacing add-on in the catalog of the Add-ons, which opens in the panel.
 */

import { html } from "lit";
import type { TemplateResult } from "lit";

import { CATALOG_PAGE, COMPLEMENTS_TOP_TAB } from "../complements/ids.ts";
import { buildPath } from "../router.ts";
import { t } from "../shell-translations.ts";
import { followLink } from "./events.ts";
import { renderAlert } from "./ha.ts";

/** A deprecation notice, ready to draw: its text, already translated, and the add-on that replaces the feature. */
export interface DeprecationNotice {
  /** The text of the notice, in the language of the user. */
  readonly text: string;
  /** The identifier of the replacing add-on in the catalog, its slug `owner/name`. */
  readonly addon: string;
}

/** The address of the page of an add-on in the catalog of the Add-ons. */
export const addonPath = (addon: string): string => buildPath({ tab: COMPLEMENTS_TOP_TAB, entry: CATALOG_PAGE, rest: [addon] });

/**
 * Draw a deprecation notice.
 *
 * @param source - The element that draws it: the link asks the panel to navigate from it.
 * @param notice - The notice.
 */
export function renderDeprecation(source: HTMLElement, notice: DeprecationNotice): TemplateResult {
  const path = addonPath(notice.addon);
  return renderAlert(
    "warning",
    html`<span class="deprecation-text">${notice.text}</span>
      <a class="deprecation-link touch-target" href=${path} @click=${(event: MouseEvent) => followLink(source, event, path)}>${t("deprecated.link")}</a>`,
    "deprecation",
  );
}
