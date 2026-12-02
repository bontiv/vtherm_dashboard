import { describe, expect, it } from "vitest";

import { withFeatureSteps } from "../src/native/tab-definitions.ts";

const CENTRAL = { thermostat_type: "thermostat_central_config" };
const SWITCH = { thermostat_type: "thermostat_over_switch" };
const CLIMATE = { thermostat_type: "thermostat_over_climate" };

describe("the features steps that a save completes", () => {
  it("sends the tab of a feature that is turned on, without changes, so that the flow stores its defaults", () => {
    const changes = { features: { use_window_feature: true } };
    expect(withFeatureSteps(changes, { ...CENTRAL, use_window_feature: true }, "central")).toEqual({ features: { use_window_feature: true }, window: {} });
  });

  it("keeps the changes of the tab of a feature that is turned on", () => {
    const changes = { features: { use_window_feature: true }, window: { window_delay: 10 } };
    expect(withFeatureSteps(changes, { ...CENTRAL, use_window_feature: true, window_delay: 10 }, "central")).toEqual(changes);
  });

  it("sends the switch of a feature again when its tab changes", () => {
    const changes = { window: { window_auto_open_threshold: 4 } };
    expect(withFeatureSteps(changes, { ...CENTRAL, use_window_feature: true, window_auto_open_threshold: 4 }, "central")).toEqual({
      features: { use_window_feature: true },
      window: { window_auto_open_threshold: 4 },
    });
  });

  it("merges the switch with the other changes of the features step", () => {
    const changes = { features: { use_motion_feature: false }, window: { window_delay: 10 } };
    expect(withFeatureSteps(changes, { ...SWITCH, use_window_feature: true, use_motion_feature: false }, "thermostat")).toEqual({
      features: { use_motion_feature: false, use_window_feature: true },
      window: { window_delay: 10 },
    });
  });

  it("leaves a feature that is off alone, even when it is turned off", () => {
    const changes = { features: { use_window_feature: false } };
    expect(withFeatureSteps(changes, { ...SWITCH, use_window_feature: false }, "thermostat")).toEqual(changes);
  });

  it("leaves a feature that is on alone when neither its switch nor its tab changes", () => {
    const changes = { main: { cycle_min: 8 } };
    expect(withFeatureSteps(changes, { ...SWITCH, use_window_feature: true, use_motion_feature: true, cycle_min: 8 }, "thermostat")).toEqual(changes);
  });

  it("does not send the tab of a feature that does not exist for the kind of configuration", () => {
    const changes = { features: { use_central_boiler_feature: true } };
    expect(withFeatureSteps(changes, { ...SWITCH, use_central_boiler_feature: true }, "thermostat")).toEqual(changes);
  });

  it("uses the step of the underlyings for the synchronization of the temperature of a climate", () => {
    const changes = { sync_device_internal_temp: { sync_entity_ids: ["number.offset"] } };
    expect(withFeatureSteps(changes, { ...CLIMATE, sync_device_internal_temp: true }, "thermostat")).toEqual({
      type: { sync_device_internal_temp: true },
      sync_device_internal_temp: { sync_entity_ids: ["number.offset"] },
    });
  });
});
