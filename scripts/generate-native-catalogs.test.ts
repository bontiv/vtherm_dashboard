import { describe, expect, it } from "vitest";

import { NATIVE_TAB_PLUGINS } from "../frontend/src/native/tab-definitions.ts";
import { buildCatalogs, buildErrorCatalogs, hasParameter, readVthermTranslations } from "./generate-native-catalogs.ts";
import { COMMON_TEXTS, ERROR_TEXTS, PLUGIN_TEXTS } from "./native-texts.ts";
import type { Text } from "./native-texts.ts";

type Translations = NonNullable<ReturnType<typeof readVthermTranslations>>;

/** The translations of Versatile Thermostat that the catalogs are built from. */
function vthermTranslations(): Translations {
  const translations = readVthermTranslations();
  if (translations === undefined) {
    throw new Error("The translations of Versatile Thermostat are missing: run scripts/fetch-external.sh or set VTHERM_VERSATILE_THERMOSTAT_DIR.");
  }
  return translations;
}

/** A copy of the translations, changed in each language by `change`. */
function changed(change: (source: Translations["en"]) => void): Translations {
  const copy = structuredClone(vthermTranslations());
  for (const source of Object.values(copy)) {
    change(source);
  }
  return copy;
}

describe("hasParameter", () => {
  it("finds a parameter of the SDK and nothing else", () => {
    expect(hasParameter("Algorithm to use (other algorithms can be installed as {plugins_link})")).toBe(true);
    expect(hasParameter("Detected sensor: {humidity_detected}")).toBe(true);
    expect(hasParameter("A value such as { \"a\": 1 } or {}")).toBe(false);
    expect(hasParameter("No parameter")).toBe(false);
  });
});

describe("texts of Versatile Thermostat with a parameter", () => {
  it("leaves out the help of a field", () => {
    const vtherm = vthermTranslations();
    expect(hasParameter(vtherm.en.config.step["valve_regulation"]?.data_description?.["proportional_function"] ?? "")).toBe(true);
    for (const plugin of ["core", "core_valve_regulation"]) {
      const { catalogs, missing } = buildCatalogs(plugin, vtherm);
      expect(missing).toEqual([]);
      for (const catalog of Object.values(catalogs)) {
        expect(catalog).not.toHaveProperty("help.proportional_function");
        expect(catalog).toHaveProperty("hint.proportional_function");
      }
    }
  });

  it("leaves out the description of a tab that the dashboard does not describe", () => {
    expect(PLUGIN_TEXTS["core_lock"]).not.toHaveProperty("description.lock");
    expect(buildCatalogs("core_lock", vthermTranslations()).catalogs.en).toHaveProperty("description.lock");
    const vtherm = changed((source) => {
      const step = source.config.step["lock"];
      if (step !== undefined) {
        step.description = `${step.description ?? ""} {lock_detected}`;
      }
    });
    const { catalogs, missing } = buildCatalogs("core_lock", vtherm);
    expect(missing).toEqual([]);
    for (const catalog of Object.values(catalogs)) {
      expect(catalog).not.toHaveProperty("description.lock");
    }
  });

  it("reports a required text as missing, with the plugin, the language and the key", () => {
    expect(PLUGIN_TEXTS["core_lock"]).not.toHaveProperty("field.lock_code");
    const vtherm = changed((source) => {
      for (const step of Object.values(source.config.step)) {
        if (step.data?.["lock_code"] !== undefined) {
          step.data["lock_code"] = `${step.data["lock_code"]} {digits}`;
        }
      }
    });
    const { catalogs, missing } = buildCatalogs("core_lock", vtherm);
    for (const language of ["en", "fr", "de"]) {
      expect(missing).toContainEqual(expect.stringMatching(new RegExp(`^core_lock: ${language} has no text for 'field\\.lock_code': the text of Versatile Thermostat has a parameter`)));
    }
    expect(catalogs.en).not.toHaveProperty("field.lock_code");
  });

  it("reports an error message as missing", () => {
    const vtherm = vthermTranslations();
    const code = Object.keys(vtherm.en.config.error).find((candidate) => ERROR_TEXTS[candidate] === undefined);
    expect(code).toBeDefined();
    const withParameter = changed((source) => {
      source.config.error[code as string] = `${source.config.error[code as string] ?? ""} {detail}`;
    });
    const { catalogs, missing } = buildErrorCatalogs(withParameter);
    expect(missing).toContainEqual(expect.stringMatching(new RegExp(`^errors: fr has no text for '${code}': the text of Versatile Thermostat has a parameter`)));
    expect(catalogs.fr).not.toHaveProperty(`error.${code}`);
  });

  it("keeps the text of the dashboard", () => {
    const vtherm = vthermTranslations();
    expect(hasParameter(vtherm.fr.config.step["humidity"]?.description ?? "")).toBe(true);
    const { catalogs, missing } = buildCatalogs("core_humidity", vtherm);
    expect(missing).toEqual([]);
    expect(catalogs.fr["description.humidity"]).toBe("Utilisez un capteur d'humidité externe.");
    expect(catalogs.en["description.humidity"]).toBe("Use an external humidity sensor.");
    expect(catalogs.de["description.humidity"]).toBe("Externen Luftfeuchtigkeitssensor verwenden.");
  });
});

describe("catalogs of the native plugins", () => {
  it("have no parameter in a text that does not come from the dashboard", () => {
    const own = new Set<string>();
    const addTexts = (texts: Readonly<Record<string, Text>>): void => {
      for (const text of Object.values(texts)) {
        own.add(text.en.trim()).add(text.fr.trim()).add(text.de.trim());
      }
    };
    addTexts(COMMON_TEXTS);
    addTexts(ERROR_TEXTS);
    for (const texts of Object.values(PLUGIN_TEXTS)) {
      addTexts(texts);
    }
    const vtherm = vthermTranslations();
    const all = [...NATIVE_TAB_PLUGINS.map((plugin) => buildCatalogs(plugin, vtherm)), buildErrorCatalogs(vtherm)];
    const foreign = all.flatMap(({ catalogs }) => Object.values(catalogs).flatMap((catalog) => Object.entries(catalog))).filter(([, text]) => hasParameter(text) && !own.has(text));
    expect(foreign).toEqual([]);
  });
});
