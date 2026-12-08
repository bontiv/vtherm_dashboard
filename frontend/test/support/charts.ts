/**
 * The rule of the charts of the native widgets: a widget that draws a chart spans two rows of the grid or more. The helpers answer the
 * history of every entity, so that each widget draws its charts, and tell whether a rendered widget drew one.
 */
import type { FakeHass } from "@vtherm/dashboard-sdk/testing";

import { deepFindAll } from "./vtherm-runtime.ts";

/** The elements that draw a chart in a widget. */
export const CHART_SELECTOR = "vtherm-time-chart, vtherm-history-curve";

/**
 * Answer every read of the history with two points of each entity asked, and every other WebSocket message with nothing, so that every
 * widget that draws a chart has points to draw.
 *
 * @param hass - The fake `hass` of the test.
 */
export function answerAnyHistory(hass: FakeHass): void {
  const now = Date.now() / 1000;
  hass.setWebSocketHandler((message) => {
    const ids = Array.isArray(message["entity_ids"]) ? (message["entity_ids"] as readonly string[]) : [];
    return Object.fromEntries(ids.map((id) => [id, [{ s: "1", lu: now - 3600 }, { s: "2", lu: now - 60 }]]));
  });
}

/**
 * Whether a rendered widget draws a chart.
 *
 * @param element - The element of the widget.
 */
export function drawsChart(element: HTMLElement): boolean {
  return deepFindAll(element, CHART_SELECTOR).length > 0;
}
