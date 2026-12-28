import { api } from "../api/client";
import type { Schemas } from "./types";
import { i18n } from "./i18n";

// Parts of Hortiplanner the owner can turn off under Settings, Features. Off means hidden everywhere; records are kept.
export type Feature = Schemas["NurseryFeature"];

const storageKey = "hortiplanner.featuresOff";

function remembered(): Feature[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(kept) ? (kept as Feature[]) : [];
  } catch {
    return [];
  }
}

const state = $state({ off: remembered() });

/** Whether a part of Hortiplanner is on. Everything is on until the owner turns it off. */
export const isOn = (feature: Feature) => !state.off.includes(feature);

/** Whether any of these parts is on, for screens several parts share. */
export const anyOn = (...features: Feature[]) => features.some(isOn);

function keep(off: Feature[]) {
  state.off = off;

  try {
    localStorage.setItem(storageKey, JSON.stringify(off));
  } catch {
    // Without storage the switches still apply until the app is closed.
  }
}

/** Fetches the switches; offline, the last ones seen on this device stay in force. */
export async function loadFeatures() {
  try {
    const { data } = await api.GET("/api/settings/features");

    if (data) {
      keep(data.filter((item) => !item.on).map((item) => item.feature));
    }
  } catch {
    // Offline: keep what was remembered.
  }
}

/** Reloads the switches whenever the app comes back into view, so a change the owner made reaches every device. */
export function watchFeatures() {
  const visible = () => {
    if (document.visibilityState === "visible") {
      void loadFeatures();
    }
  };

  document.addEventListener("visibilitychange", visible);
  return () => document.removeEventListener("visibilitychange", visible);
}

/**
 * Turns a part on or off for everyone. Only the owner can. Gives the reason to show if it couldn't be, or "" once it
 * has been.
 */
export async function setFeature(
  feature: Feature,
  on: boolean,
): Promise<string> {
  const { error, response } = await api.PUT(
    "/api/settings/features/{feature}",
    {
      params: { path: { feature } },
      body: { on },
    },
  );

  // Shown straight away, then what the server now holds, including any switch someone else turned meanwhile.
  if (response.ok) {
    keep(
      on
        ? state.off.filter((item) => item !== feature)
        : [...state.off.filter((item) => item !== feature), feature],
    );
  }

  await loadFeatures();

  if (response.ok) {
    return "";
  }

  return error?.problem === "PlantHealthHold"
    ? i18n.m.settings.features.passportsHeldByPlantHealthHold
    : i18n.m.settings.features.thatCouldntBeChangedPleaseTry;
}

/** What each switch is called and what it's for. "whileOff" is something to know only while it's off. */
export type FeatureInfo = {
  feature: Feature;
  readonly label: string;
  readonly about: string;
  readonly whileOff?: string;
};

/** The switches under Settings, Features, in the order shown. */
export const featureGroups: {
  readonly heading: string;
  features: FeatureInfo[];
}[] = [
  {
    get heading() {
      return i18n.m.settings.features.growing;
    },
    features: [
      {
        feature: "MotherPlants",
        get label() {
          return i18n.m.settings.features.motherPlants;
        },
        get about() {
          return i18n.m.settings.features.motherPlantsAbout;
        },
      },
      {
        feature: "Jobs",
        get label() {
          return i18n.m.settings.features.jobs;
        },
        get about() {
          return i18n.m.settings.features.jobsAbout;
        },
      },
      {
        feature: "BatchPhotos",
        get label() {
          return i18n.m.settings.features.batchPhotos;
        },
        get about() {
          return i18n.m.settings.features.batchPhotosAbout;
        },
      },
      {
        feature: "Passports",
        get label() {
          return i18n.m.settings.features.plantPassports;
        },
        get about() {
          return i18n.m.settings.features.plantPassportsAbout;
        },
        get whileOff() {
          return i18n.m.settings.features.plantPassportsWhileOff;
        },
      },
    ],
  },
  {
    get heading() {
      return i18n.m.settings.features.buyingAndSelling;
    },
    features: [
      {
        feature: "TraySales",
        get label() {
          return i18n.m.settings.features.salesFromTrays;
        },
        get about() {
          return i18n.m.settings.features.salesFromTraysAbout;
        },
      },
      {
        feature: "Invoices",
        get label() {
          return i18n.m.settings.features.tradeInvoices;
        },
        get about() {
          return i18n.m.settings.features.tradeInvoicesAbout;
        },
      },
      {
        feature: "Purchases",
        get label() {
          return i18n.m.settings.features.supplierInvoices;
        },
        get about() {
          return i18n.m.settings.features.supplierInvoicesAbout;
        },
      },
      {
        feature: "Costs",
        get label() {
          return i18n.m.settings.features.costs;
        },
        get about() {
          return i18n.m.settings.features.costsAbout;
        },
      },
    ],
  },
  {
    get heading() {
      return i18n.m.settings.features.placesAndTools;
    },
    features: [
      {
        feature: "PlacesMap",
        get label() {
          return i18n.m.settings.features.placesMap;
        },
        get about() {
          return i18n.m.settings.features.placesMapAbout;
        },
      },
      {
        feature: "Climate",
        get label() {
          return i18n.m.settings.features.sensorsAndClimate;
        },
        get about() {
          return i18n.m.settings.features.sensorsAndClimateAbout;
        },
        get whileOff() {
          return i18n.m.settings.features.sensorsAndClimateWhileOff;
        },
      },
      {
        feature: "BenchStations",
        get label() {
          return i18n.m.settings.features.sharedDevices;
        },
        get about() {
          return i18n.m.settings.features.sharedDevicesAbout;
        },
        get whileOff() {
          return i18n.m.settings.features.sharedDevicesWhileOff;
        },
      },
      {
        feature: "Assistant",
        get label() {
          return i18n.m.settings.features.askHortiplannerAi;
        },
        get about() {
          return i18n.m.settings.features.askHortiplannerAiAbout;
        },
        get whileOff() {
          return i18n.m.settings.features.askHortiplannerAiWhileOff;
        },
      },
    ],
  },
];
