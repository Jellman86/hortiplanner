import { stageLabel } from "./production";
import { scoreOf } from "./search";
import type { Schemas } from "./types";
import { plantName } from "./work";

type Container = Schemas["ContainerResponse"];

/**
 * Uses the same matching rules as Search in the top bar: label and batch codes (including "15", "C15",
 * "tray 15"), common names, varieties, botanical names, places, pot sizes, stages and single-letter typos.
 */
export function findTrays(containers: Container[], query: string): Container[] {
  if (!query.trim()) {
    return [];
  }

  return containers
    .map((container) => {
      const names = [
        ...new Set(
          container.contents.map((line) =>
            plantName(line.commonName, line.variety),
          ),
        ),
      ].join(" ");
      const botanicals = container.contents
        .map((line) => line.botanicalName ?? "")
        .filter(Boolean);
      const batchCodes = [
        ...new Set(container.contents.map((line) => line.traceabilityCode)),
      ];
      const own = scoreOf(query, {
        codes: [container.labelCode],
        name: names,
        other: [
          ...botanicals,
          container.locationName ?? "",
          container.potSizeName ?? "",
          container.stage ? stageLabel(container.stage) : "",
        ],
      });
      const batchScore = Math.max(
        0,
        ...batchCodes.map((code) => {
          const hit = scoreOf(query, { codes: [code], name: "" });
          return hit > 0 ? hit - 50 : 0;
        }),
      );
      return { container, score: Math.max(own, batchScore) };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.container.labelCode.localeCompare(b.container.labelCode),
    )
    .map((entry) => entry.container);
}
