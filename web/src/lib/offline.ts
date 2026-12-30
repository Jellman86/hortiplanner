import type { Me } from "./boot";
import type { LifecycleBenchCounts } from "./lifecycleBench";
import { applyPendingWork, nextStamp, pendingForContainer } from "./queue";
import type { Schemas } from "./types";

const keys = {
  me: "hortiplanner.me",
  containers: "hortiplanner.containers",
  containersAt: "hortiplanner.containersAt",
  places: "hortiplanner.places",
  potSizes: "hortiplanner.potSizes",
  production: "hortiplanner.production",
  benchCounts: "hortiplanner.benchCounts",
  treatmentChoices: "hortiplanner.treatmentChoices",
};

const maxTreatmentChoices = 8;

const maxPotSizes = 200;
const maxProductionRows = 1500;

function read<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key);
    return value === null ? null : (JSON.parse(value) as T);
  } catch {
    return null;
  }
}

function readArray<T>(key: string): T[] {
  const value = read<unknown>(key);
  return Array.isArray(value) ? (value as T[]) : [];
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Without storage nothing is remembered, which is the safe way round.
  }
}

export function rememberMe(me: Me | null) {
  if (me) {
    write(keys.me, me);
  } else {
    remove(keys.me);
  }
}

export function forgetMe() {
  rememberMe(null);
}

/** The last person signed in, for working with no signal; never on a bench, where anyone could pick it up. */
export const rememberedMe = (): Me | null => {
  if (isBenchDevice()) {
    return null;
  }

  const value = read<unknown>(keys.me);
  return value &&
    typeof value === "object" &&
    typeof (value as Me).id === "string"
    ? (value as Me)
    : null;
};

const benchKey = "hortiplanner.benchDevice";

export function isBenchDevice(): boolean {
  try {
    return localStorage.getItem(benchKey) === "yes";
  } catch {
    return false;
  }
}

export function rememberBench(atBench: boolean) {
  try {
    if (atBench) {
      localStorage.setItem(benchKey, "yes");
    } else {
      localStorage.removeItem(benchKey);
    }
  } catch {
    // Without storage nothing is remembered, which is the safe way round.
  }
}

export function rememberContainers(
  containers: Schemas["ContainerResponse"][],
  fetchedAt = nextStamp(),
) {
  if (write(keys.containers, containers)) {
    if (!write(keys.containersAt, fetchedAt)) {
      remove(keys.containersAt);
    }
  }
}

export function rememberedContainersAt(): number | undefined {
  const value = read<unknown>(keys.containersAt);
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

/** Every tray this device last saw with plants in it, with this person's waiting offline work applied. */
export function rememberedContainers(): Schemas["ContainerResponse"][] {
  const containers = readArray<Schemas["ContainerResponse"]>(keys.containers);
  const cachedAt = rememberedContainersAt();
  let places: Schemas["LocationResponse"][] | null = null;

  return containers.map((container) => {
    const pending = pendingForContainer(container.id, cachedAt);
    if (pending.length === 0) {
      return container;
    }
    places ??= rememberedPlaces();
    return applyPendingWork(container, pending, places);
  });
}

export function rememberedContainer(label: string) {
  const wanted = label.trim().toLowerCase();
  const found =
    readArray<Schemas["ContainerResponse"]>(keys.containers).find(
      (container) => container.labelCode.toLowerCase() === wanted,
    ) ?? null;

  if (!found) {
    return null;
  }

  const pending = pendingForContainer(found.id, rememberedContainersAt());
  return pending.length > 0
    ? applyPendingWork(found, pending, rememberedPlaces())
    : found;
}

export function rememberPlaces(places: Schemas["LocationResponse"][]) {
  write(keys.places, places);
}

export const rememberedPlaces = () =>
  readArray<Schemas["LocationResponse"]>(keys.places);

export function rememberPotSizes(potSizes: Schemas["PotSizeResponse"][]) {
  write(keys.potSizes, potSizes.slice(0, maxPotSizes));
}

export const rememberedPotSizes = () =>
  readArray<Schemas["PotSizeResponse"]>(keys.potSizes);

/** What's at each stage of the nursery, and when it was counted; no counts when this device has never had any. */
export interface BenchCountsNow {
  counts: LifecycleBenchCounts | null;
  at: number | null;
  /** Counted just now, rather than the last time there was a signal. */
  current: boolean;
}

/** Kept with whose they are, since an owner's counts say things staff aren't shown. */
export function rememberBenchCounts(person: string, now: BenchCountsNow) {
  write(keys.benchCounts, { person, counts: now.counts, at: now.at });
}

export function rememberedBenchCounts(person: string): BenchCountsNow | null {
  const value = read<{
    person?: unknown;
    counts?: LifecycleBenchCounts;
    at?: unknown;
  }>(keys.benchCounts);
  return value?.person === person &&
    typeof value.at === "number" &&
    typeof value.counts?.growingTrayCount === "number"
    ? { counts: value.counts, at: value.at, current: false }
    : null;
}

export function rememberProduction(rows: Schemas["ProductionRow"][]) {
  write(keys.production, rows.slice(0, maxProductionRows));
}

export const rememberedProduction = () =>
  readArray<Schemas["ProductionRow"]>(keys.production);

function tidyChoiceList(values: readonly string[] | undefined): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const raw of values ?? []) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(trimmed);
    if (cleaned.length >= maxTreatmentChoices) break;
  }
  return cleaned;
}

export function mergeTreatmentChoices(
  primary: Partial<Schemas["TreatmentChoices"]> | null | undefined,
  secondary?: Partial<Schemas["TreatmentChoices"]> | null,
): Schemas["TreatmentChoices"] {
  return {
    products: tidyChoiceList([
      ...(primary?.products ?? []),
      ...(secondary?.products ?? []),
    ]),
    doses: tidyChoiceList([
      ...(primary?.doses ?? []),
      ...(secondary?.doses ?? []),
    ]),
    areas: tidyChoiceList([
      ...(primary?.areas ?? []),
      ...(secondary?.areas ?? []),
    ]),
  };
}

export function rememberedTreatmentChoices(): Schemas["TreatmentChoices"] {
  const value = read<Partial<Schemas["TreatmentChoices"]>>(
    keys.treatmentChoices,
  );
  return mergeTreatmentChoices(value);
}

export function rememberTreatmentChoices(
  choices: Partial<Schemas["TreatmentChoices"]>,
): Schemas["TreatmentChoices"] {
  const cleaned = mergeTreatmentChoices(choices);
  write(keys.treatmentChoices, cleaned);
  return cleaned;
}

export function rememberTreatmentUsed(used: {
  product: string;
  dose: string;
  area: string;
}): Schemas["TreatmentChoices"] {
  const existing = rememberedTreatmentChoices();
  return rememberTreatmentChoices({
    products: [used.product, ...existing.products],
    doses: [used.dose, ...existing.doses],
    areas: [used.area, ...existing.areas],
  });
}
