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

/**
 * What each switch is called and what turning it off hides, in the order shown under Settings, Features. "whileOn"
 * and "whileOff" say what the switch would do as it stands; "note" is a sentence of its own, if any.
 */
export type FeatureInfo = {
  feature: Feature;
  label: string;
  whileOn: string;
  whileOff: string;
  note?: string;
};

export const featureInfo: FeatureInfo[] = [
  {
    feature: "Climate",
    get label() {
      return i18n.m.settings.features.sensorsAndClimate;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings;
    },
    get note() {
      return i18n.m.settings.features.whileItsOffReadingsThatSensors;
    },
  },
  {
    feature: "PlacesMap",
    get label() {
      return i18n.m.settings.features.placesMap;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides2;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings2;
    },
  },
  {
    feature: "Passports",
    get label() {
      return i18n.m.settings.features.plantPassports;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides3;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings3;
    },
    get note() {
      return i18n.m.settings.features.theseRulesAreForNurseries;
    },
  },
  {
    feature: "MotherPlants",
    get label() {
      return i18n.m.settings.features.motherPlants;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides4;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings4;
    },
    get note() {
      return i18n.m.settings.features.mothersAlreadyRecordedStillShowOn;
    },
  },
  {
    feature: "Jobs",
    get label() {
      return i18n.m.settings.features.jobs;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides5;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings5;
    },
  },
  {
    feature: "Invoices",
    get label() {
      return i18n.m.settings.features.tradeInvoices;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides6;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings6;
    },
  },
  {
    feature: "Purchases",
    get label() {
      return i18n.m.settings.features.supplierInvoices;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides7;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings7;
    },
  },
  {
    feature: "BatchPhotos",
    get label() {
      return i18n.m.settings.features.batchPhotos;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides8;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings8;
    },
  },
  {
    feature: "Assistant",
    get label() {
      return i18n.m.settings.features.askHortiplannerAi;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides9;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings9;
    },
    get note() {
      return i18n.m.settings.features.itAlsoNeedsAnOpenrouterKey;
    },
  },
  {
    feature: "Costs",
    get label() {
      return i18n.m.settings.features.costs;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides10;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings10;
    },
    get note() {
      return i18n.m.settings.features.whileItsOffACostAlready;
    },
  },
  {
    feature: "TraySales",
    get label() {
      return i18n.m.settings.features.salesFromTrays;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides11;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings11;
    },
    get note() {
      return i18n.m.settings.features.salesAlreadyRecordedStillShowIn;
    },
  },
  {
    feature: "BenchStations",
    get label() {
      return i18n.m.settings.features.sharedDevices;
    },
    get whileOn() {
      return i18n.m.settings.features.itsOnTurningItOffHides12;
    },
    get whileOff() {
      return i18n.m.settings.features.itsOffTurningItOnBrings12;
    },
    get note() {
      return i18n.m.settings.features.whileItsOffADeviceAlready;
    },
  },
];
