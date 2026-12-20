import type { PlacementLineage, PlacedEntry, ShownContribution } from "@vtherm/dashboard-sdk";
import { describe, expect, it } from "vitest";

import { buildNativeWidgetPresentation, nativeWidgetPresentation } from "../src/components/native-presentation.ts";
import { GLOBAL_WIDGET_IDS, WIDGET_IDS } from "../src/native/widgets/ids.ts";

function slot(id: string, placement?: Record<string, string>, state: PlacementLineage["state"] = "active", replacementChain: readonly string[] = []): PlacementLineage {
  const entry: PlacedEntry = {
    id,
    pluginId: id.split(".")[0] ?? "",
    hook: id.startsWith("core.widget.central_mode") || id === GLOBAL_WIDGET_IDS.presence ? "global_widget" : "thermostat_widget",
    contribution: { id, component: "test-widget", ...(placement === undefined ? {} : { placement }) } as ShownContribution,
  };
  return { entry, state, replacementChain, resolvedState: replacementChain.length === 0 ? state : "active" };
}

const itemIds = (items: ReturnType<typeof buildNativeWidgetPresentation>): string[] =>
  items.map((item) => (item.kind === "entry" ? item.entry.id : `card:${item.id}`));

describe("native widget presentation", () => {
  it("maps a contribution to multiple owned fragments and its primary card", () => {
    expect(nativeWidgetPresentation(slot(WIDGET_IDS.mode).entry)).toEqual({
      primaryCard: "mode-action",
      fragments: [
        { card: "mode-action", kind: "mode-action" },
        { card: "thermostat-status", kind: "status" },
      ],
    });
  });

  it("maps thermostat presence to its shared status card", () => {
    expect(nativeWidgetPresentation(slot(WIDGET_IDS.thermostatPresence).entry)).toEqual({
      primaryCard: "thermostat-status",
      fragments: [{ card: "thermostat-status", kind: "status" }],
    });
  });

  it("keeps alerts as their own primary detail card while assigning their state fragment to the shared card", () => {
    const alerts = slot(WIDGET_IDS.alerts);
    const presentation = nativeWidgetPresentation(alerts.entry);
    const items = buildNativeWidgetPresentation([alerts], [alerts.entry]);
    expect(presentation?.primaryCard).toBe("standalone");
    expect(items).toMatchObject([
      { kind: "native-card", id: "thermostat-status", fragments: [{ entry: { id: WIDGET_IDS.alerts }, kind: "status" }] },
      { kind: "entry", entry: { id: WIDGET_IDS.alerts }, presentation: "details" },
    ]);
  });

  it("groups visible global and thermostat fragments once, omitting empty shared cards", () => {
    const global = [slot(GLOBAL_WIDGET_IDS.centralMode), slot(GLOBAL_WIDGET_IDS.presence)];
    expect(itemIds(buildNativeWidgetPresentation(global, global.map(({ entry }) => entry)))).toEqual(["card:global-status"]);
    expect(itemIds(buildNativeWidgetPresentation(global, [global[0]!.entry]))).toEqual(["card:global-status"]);
    expect(itemIds(buildNativeWidgetPresentation(global, []))).toEqual([]);
  });

  it("moves third-party before and after placements to the shared card's edges in resolved order", () => {
    const lineage = [
      slot("third.before", { before: WIDGET_IDS.mode }),
      slot(WIDGET_IDS.mode),
      slot("third.after", { after: WIDGET_IDS.preset }),
      slot(WIDGET_IDS.heating),
      slot(WIDGET_IDS.preset),
      slot("third.unrelated"),
    ];
    expect(itemIds(buildNativeWidgetPresentation(lineage, lineage.map(({ entry }) => entry)))).toEqual([
      "third.before",
      "card:mode-action",
      "third.after",
      "card:thermostat-status",
      "third.unrelated",
    ]);
  });

  it("uses hidden grouped targets as edge anchors and keeps replacements independent", () => {
    const lineage = [
      slot(WIDGET_IDS.mode),
      slot("third.replace", { replace: WIDGET_IDS.heating }),
      slot(WIDGET_IDS.heating, undefined, "replaced", ["third.replace"]),
      slot("third.after", { after: WIDGET_IDS.heating }),
    ];
    expect(itemIds(buildNativeWidgetPresentation(lineage, [lineage[0]!.entry, lineage[1]!.entry, lineage[3]!.entry]))).toEqual([
      "card:mode-action",
      "card:thermostat-status",
      "third.replace",
      "third.after",
    ]);

    const hiddenTarget = [slot(WIDGET_IDS.mode), slot("third.after-hidden", { after: WIDGET_IDS.preset }), slot(WIDGET_IDS.preset)];
    expect(itemIds(buildNativeWidgetPresentation(hiddenTarget, [hiddenTarget[0]!.entry, hiddenTarget[1]!.entry]))).toEqual(["card:mode-action", "third.after-hidden", "card:thermostat-status"]);
  });

  it("resolves chained replacements before deciding whether a placement follows the card or the replacement", () => {
    const lineage = [
      slot(WIDGET_IDS.mode),
      slot("third.one", { replace: WIDGET_IDS.heating }, "replaced", ["third.two"]),
      slot("third.two", { replace: "third.one" }),
      slot("third.after", { after: WIDGET_IDS.heating }),
      slot(WIDGET_IDS.heating, undefined, "replaced", ["third.one", "third.two"]),
    ];
    expect(itemIds(buildNativeWidgetPresentation(lineage, [lineage[0]!.entry, lineage[2]!.entry, lineage[3]!.entry]))).toEqual([
      "card:mode-action",
      "card:thermostat-status",
      "third.two",
      "third.after",
    ]);
  });
});
