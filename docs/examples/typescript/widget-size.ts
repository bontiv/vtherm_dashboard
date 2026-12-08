import { defineTranslations } from "@vtherm/dashboard-sdk";
import type { UiPluginDefinition } from "@vtherm/dashboard-sdk";

/** A plugin whose widgets declare their size in the grid of the overview of a thermostat. */
export const definition: UiPluginDefinition = {
  id: "my_sizes",
  translations: defineTranslations({ "widget.chart.title": "Last 24 hours", "widget.gauge.title": "Heating share", "widget.alerts.title": "Alerts" }),
  contributions: {
    thermostat_widget: [
      // Two columns and two rows of the grid (256 px): a widget that draws a chart takes two rows or more.
      { id: "my_sizes.widget.chart", component: "my-chart-widget", size: { columns: 2, rows: 2 } },
      // No size: one column and one row of 120 px, which grows when its content is higher.
      { id: "my_sizes.widget.gauge", component: "my-gauge-widget" },
      // The whole row, whatever the number of columns, and one row high.
      { id: "my_sizes.widget.alerts", component: "my-alerts-widget", size: { columns: "full" } },
    ],
  },
};
