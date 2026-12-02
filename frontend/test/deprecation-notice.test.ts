// @vitest-environment happy-dom
/** The notice of a feature of the core that a plugin replaces, with its link to the page of the add-on in the catalog. */
import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";

import { addonPath, renderDeprecation } from "../src/components/deprecation-notice.ts";
import { NAVIGATE_EVENT } from "../src/components/events.ts";
import type { NavigateDetail } from "../src/components/events.ts";

afterEach(() => {
  document.body.replaceChildren();
});

/** Draw a notice in a new element of the page. */
function draw(addon = "jmcollin78/vtherm_auto_start_stop"): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  render(renderDeprecation(host, { text: "This feature is deprecated.", addon }), host);
  return host;
}

describe("the deprecation notice", () => {
  it("is a warning that holds its text and a link to the page of the add-on in the catalog", () => {
    const host = draw();
    const alert = host.querySelector(".deprecation");
    // Out of Home Assistant, ha-alert is not defined: the fallback has the class of the type of the message.
    expect(alert?.classList.contains("warning")).toBe(true);
    expect(alert?.querySelector(".deprecation-text")?.textContent).toBe("This feature is deprecated.");
    const link = alert?.querySelector<HTMLAnchorElement>("a.deprecation-link");
    expect(link?.textContent).toBe("Find the replacing plugin in the VT add-ons");
    expect(link?.getAttribute("href")).toBe("/vtherm/core_complements.top.complements/core_complements.page.catalog/jmcollin78%2Fvtherm_auto_start_stop");
  });

  it("gives the address of the page of an add-on", () => {
    expect(addonPath("jmcollin78/vtherm_climate_replication")).toBe("/vtherm/core_complements.top.complements/core_complements.page.catalog/jmcollin78%2Fvtherm_climate_replication");
  });

  it("asks the panel to open the page of the add-on, without loading a new page", () => {
    const host = draw("jmcollin78/vtherm_heating_failure_detection");
    const paths: string[] = [];
    host.addEventListener(NAVIGATE_EVENT, (event) => paths.push((event as CustomEvent<NavigateDetail>).detail.path));
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    host.querySelector<HTMLAnchorElement>("a.deprecation-link")?.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(paths).toEqual([addonPath("jmcollin78/vtherm_heating_failure_detection")]);
  });
});
