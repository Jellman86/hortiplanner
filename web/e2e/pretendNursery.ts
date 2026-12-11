import type { Page } from "@playwright/test";

// A made-up nursery answering for the server, for screens that only need to read: who is signed in, which parts are
// on, its places and what's growing in them. Plant health examinations sent to it are kept to look at.

export type PretendPlace = {
  id: string;
  name: string;
  kind?: string;
  parentId?: string | null;
  photoIds?: string[];
};

export type PretendTray = {
  id: string;
  labelCode: string;
  commonName: string;
  variety?: string | null;
  placeId: string;
  plantId?: string;
  quantity?: number;
  stage?: string;
  hasPhoto?: boolean;
  notCounted?: boolean;
  sown?: object;
  purpose?: string;
  containerKind?: string;
  potSizeName?: string;
  supplierName?: string;
  trays?: number;
  cellsPerTray?: number;
};

export type Examination = {
  tray: string;
  body: { eventId: string; outcome: string; findings: string | null };
};

export const nurseryId = (n: number) =>
  `0193a6f0-0000-7000-8000-${n.toString(16).padStart(12, "0")}`;

export async function pretendNursery(
  page: Page,
  {
    owner = true,
    features = [],
    places = [],
    trays = [],
    alerts = [],
    sent = [],
  }: {
    owner?: boolean;
    /** Parts of Hortiplanner turned off. */
    features?: string[];
    places?: PretendPlace[];
    trays?: PretendTray[];
    alerts?: {
      kind: string;
      title: string;
      why: string;
      where: string;
    }[];
    sent?: Examination[];
  } = {},
) {
  const byId = new Map(places.map((place) => [place.id, place]));
  // As the server does, the site is left out of the places inside it.
  const pathOf = (place: PretendPlace): string => {
    const parent = place.parentId ? byId.get(place.parentId) : undefined;
    return parent && parent.kind !== "Site"
      ? `${pathOf(parent)}, ${place.name}`
      : place.name;
  };
  const allFeatures = [
    "Climate",
    "PlacesMap",
    "Passports",
    "MotherPlants",
    "Jobs",
    "Invoices",
    "Purchases",
    "BatchPhotos",
    "Assistant",
    "Costs",
    "TraySales",
    "BenchStations",
  ];

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const health = path.match(/^\/api\/containers\/([^/]+)\/plant-health$/);

    if (health && request.method() === "POST") {
      sent.push({ tray: health[1], body: request.postDataJSON() });
      await route.fulfill({ status: 201, json: { eventId: "x" } });
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "person",
        name: owner ? "Sam" : "Alex",
        isOwner: owner,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/assistant/status": { canAsk: false, setUp: false },
      "/api/settings/features": allFeatures.map((feature) => ({
        feature,
        on: !features.includes(feature),
      })),
      "/api/alerts": alerts.map((alert) => ({
        ...alert,
        count: 1,
        level: "Soon",
      })),
      "/api/locations": places.map((place, index) => ({
        id: place.id,
        name: place.name,
        kind: place.kind ?? "Bench",
        parentId: place.parentId ?? null,
        archived: false,
        photoIds: place.photoIds ?? [],
        askablePhotoIds: place.photoIds ?? [],
        path: pathOf(place),
        labelCode: `P${String(index + 1).padStart(4, "0")}`,
        lastUsedAt: null,
      })),
      "/api/production": trays.map((tray, index) => ({
        containerId: tray.id,
        labelCode: tray.labelCode,
        batchId: nurseryId(5000 + index),
        traceabilityCode: `B-${tray.labelCode}`,
        plantId: tray.plantId ?? nurseryId(9000 + index),
        commonName: tray.commonName,
        variety: tray.variety ?? null,
        botanicalName: null,
        quantity: tray.quantity ?? 24,
        stage: tray.stage ?? "Germinated",
        stageSince: "2026-12-01",
        locationName: byId.has(tray.placeId)
          ? pathOf(byId.get(tray.placeId)!)
          : null,
        potSizeName: tray.potSizeName ?? null,
        supplierName: tray.supplierName ?? null,
        hasPhoto: tray.hasPhoto ?? false,
        locationId: tray.placeId,
        notCounted: tray.notCounted ?? false,
        sown: tray.sown ?? null,
        purpose: tray.purpose ?? "ForSale",
        containerKind: tray.containerKind ?? "Tray",
        trays: tray.trays ?? null,
        cellsPerTray: tray.cellsPerTray ?? null,
      })),
    };

    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });
}
