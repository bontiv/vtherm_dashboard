import { defineTranslations } from "@vtherm/dashboard-sdk";
import type { PlacementLineage, PlacedEntry } from "@vtherm/dashboard-sdk";

import { de, en, fr } from "../native/catalogs/core.ts";
import { DETAIL_WIDGET_IDS, FEATURE_WIDGET_IDS, GLOBAL_WIDGET_IDS, WIDGET_IDS } from "../native/widgets/ids.ts";

const coreTranslations = defineTranslations(en, { fr, de });

export type NativeCardId = "global-status" | "thermostat-status" | "mode-action";
export type NativeWidgetFragment = "status" | "mode-action";

export interface NativeWidgetPresentation {
  readonly primaryCard: NativeCardId | "standalone";
  readonly fragments: readonly { readonly card: NativeCardId; readonly kind: NativeWidgetFragment }[];
  readonly standalonePart?: string;
}

export interface NativePresentationCard {
  readonly kind: "native-card";
  readonly id: NativeCardId;
  readonly fragments: readonly { readonly entry: PlacedEntry; readonly kind: NativeWidgetFragment }[];
}

export interface NativePresentationEntry {
  readonly kind: "entry";
  readonly entry: PlacedEntry;
  readonly presentation?: string;
}

export type WidgetPresentationItem = NativePresentationCard | NativePresentationEntry;

const presentations: Readonly<Record<string, NativeWidgetPresentation>> = {
  [GLOBAL_WIDGET_IDS.centralMode]: { primaryCard: "global-status", fragments: [{ card: "global-status", kind: "status" }] },
  [GLOBAL_WIDGET_IDS.presence]: { primaryCard: "global-status", fragments: [{ card: "global-status", kind: "status" }] },
  [GLOBAL_WIDGET_IDS.boiler]: { primaryCard: "global-status", fragments: [{ card: "global-status", kind: "status" }], standalonePart: "details" },
  [WIDGET_IDS.mode]: {
    primaryCard: "mode-action",
    fragments: [
      { card: "mode-action", kind: "mode-action" },
      { card: "thermostat-status", kind: "status" },
    ],
  },
  [WIDGET_IDS.thermostatPresence]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [WIDGET_IDS.alerts]: { primaryCard: "standalone", fragments: [{ card: "thermostat-status", kind: "status" }], standalonePart: "details" },
  [WIDGET_IDS.heating]: { primaryCard: "mode-action", fragments: [{ card: "mode-action", kind: "mode-action" }] },
  [WIDGET_IDS.preset]: {
    primaryCard: "mode-action",
    fragments: [
      { card: "mode-action", kind: "mode-action" },
      { card: "thermostat-status", kind: "status" },
    ],
  },
  [WIDGET_IDS.safety]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [FEATURE_WIDGET_IDS.window]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [FEATURE_WIDGET_IDS.motion]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [FEATURE_WIDGET_IDS.overpowering]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [FEATURE_WIDGET_IDS.lock]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
  [DETAIL_WIDGET_IDS.boiler]: { primaryCard: "thermostat-status", fragments: [{ card: "thermostat-status", kind: "status" }] },
};

/** The native card and its fragments that a contribution owns, if it is grouped. */
export function nativeWidgetPresentation(entry: PlacedEntry): NativeWidgetPresentation | undefined {
  return presentations[entry.id];
}

/** The shared native card title, translated with the core plugin catalog. */
export function nativeCardHeading(card: NativeCardId, language: string): string {
  return coreTranslations.resolve(language || "en", card === "mode-action" ? "widget.mode.title" : "widget.status.title");
}

/**
 * Compose visible native fragments into shared cards while moving third-party before/after placements to the primary card edge.
 */
export function buildNativeWidgetPresentation(lineage: readonly PlacementLineage[], visibleEntries: readonly PlacedEntry[]): WidgetPresentationItem[] {
  const visibleIds = new Set(visibleEntries.map((entry) => entry.id));
  const slotById = new Map(lineage.map((slot) => [slot.entry.id, slot]));
  const indexById = new Map(lineage.map((slot, index) => [slot.entry.id, index]));
  const anchors = new Map<NativeCardId, number>();
  const fragments = new Map<NativeCardId, { entry: PlacedEntry; kind: NativeWidgetFragment }[]>();

  lineage.forEach((slot, index) => {
    const presentation = nativeWidgetPresentation(slot.entry);
    if (presentation === undefined) {
      return;
    }
    for (const fragment of presentation.fragments) {
      anchors.set(fragment.card, Math.min(anchors.get(fragment.card) ?? index, index));
      if (slot.state === "active" && visibleIds.has(slot.entry.id)) {
        const owned = fragments.get(fragment.card) ?? [];
        owned.push({ entry: slot.entry, kind: fragment.kind });
        fragments.set(fragment.card, owned);
      }
    }
  });

  const edgeOf = (entry: PlacedEntry): { readonly card: NativeCardId; readonly side: "before" | "after" } | undefined => {
    const contribution = entry.contribution as { placement?: Record<string, string> };
    const placement = contribution.placement;
    if (placement === undefined) {
      return undefined;
    }
    const side = "before" in placement ? "before" : "after" in placement ? "after" : undefined;
    const targetId = side === undefined ? undefined : placement[side];
    if (side === undefined || targetId === undefined) {
      return undefined;
    }
    const target = slotById.get(targetId);
    const resolvedId = target?.replacementChain.at(-1) ?? targetId;
    const resolvedSlot = slotById.get(resolvedId);
    const targetPresentation = resolvedSlot === undefined ? undefined : nativeWidgetPresentation(resolvedSlot.entry);
    return targetPresentation === undefined || targetPresentation.primaryCard === "standalone" ? undefined : { card: targetPresentation.primaryCard, side };
  };

  const edges = new Map<NativeCardId, { before: string[]; after: string[] }>();
  const edgeById = new Map<string, { readonly card: NativeCardId; readonly side: "before" | "after" }>();
  for (const slot of lineage) {
    if (slot.state !== "active" || !visibleIds.has(slot.entry.id) || nativeWidgetPresentation(slot.entry) !== undefined) {
      continue;
    }
    const edge = edgeOf(slot.entry);
    if (edge === undefined) {
      continue;
    }
    const group = edges.get(edge.card) ?? { before: [], after: [] };
    group[edge.side].push(slot.entry.id);
    edges.set(edge.card, group);
    edgeById.set(slot.entry.id, edge);
  }

  const items: WidgetPresentationItem[] = [];
  const emittedCards = new Set<NativeCardId>();
  const emitCard = (card: NativeCardId): void => {
    const owned = fragments.get(card);
    if (owned !== undefined && owned.length > 0) {
      items.push({ kind: "native-card", id: card, fragments: owned });
    }
    emittedCards.add(card);
  };
  const emitEdges = (card: NativeCardId, side: "before" | "after"): void => {
    for (const id of edges.get(card)?.[side] ?? []) {
      const slot = slotById.get(id);
      if (slot !== undefined) {
        items.push({ kind: "entry", entry: slot.entry });
      }
    }
  };

  lineage.forEach((slot, index) => {
    for (const [card, anchor] of anchors) {
      if (anchor !== index || emittedCards.has(card)) {
        continue;
      }
      emitEdges(card, "before");
      emitCard(card);
      emitEdges(card, "after");
    }
    if (slot.state !== "active" || !visibleIds.has(slot.entry.id) || edgeById.has(slot.entry.id)) {
      return;
    }
    const presentation = nativeWidgetPresentation(slot.entry);
    if (presentation === undefined) {
      items.push({ kind: "entry", entry: slot.entry });
    } else if (presentation.standalonePart !== undefined) {
      items.push({ kind: "entry", entry: slot.entry, presentation: presentation.standalonePart });
    }
  });

  return items;
}
