import type { AskRecord } from "../../lib/askMarkdown";
import type { AskSource } from "../../lib/assistant.svelte";
import type { LifecycleRef } from "../../lib/lifecycles";
import type { SettingsPage } from "../../lib/settings";

/** Where a record in an answer opens, for the records this person can open. */
export type AskOpeners = {
  onOpenTray: (label: string) => void;
  onOpenPlace: (id: string) => void;
  onOpenPlant?: (id: string) => void;
  onOpenSeedStock?: (id: string) => void;
  onOpenLifecycle?: (ref: LifecycleRef) => void;
  onOpenMoney?: (target: string) => void;
  onOpenPurchase?: (id: string) => void;
  onOpenSupplier?: (id: string) => void;
  onOpenSettings?: (page: SettingsPage) => void;
};

const lifecycleKey = /^(seed-stock|batch)\/([^/]+)$/;

/** Whether this person can open a record an answer looked at. */
export function canOpenSource(openers: AskOpeners, source: AskSource) {
  switch (source.kind) {
    case "tray":
    case "place":
      return true;
    case "plant":
      return !!openers.onOpenPlant;
    case "seed-stock":
      return !!openers.onOpenSeedStock;
    case "money":
      return !!openers.onOpenMoney;
    case "purchase":
      return !!openers.onOpenPurchase;
    case "supplier":
      return !!openers.onOpenSupplier;
    case "lifecycle":
      return !!openers.onOpenLifecycle && lifecycleKey.test(source.key);
    default:
      return false;
  }
}

/** Opens a record an answer looked at. */
export function openSource(openers: AskOpeners, source: AskSource) {
  switch (source.kind) {
    case "tray":
      openers.onOpenTray(source.key);
      break;
    case "place":
      openers.onOpenPlace(source.key);
      break;
    case "plant":
      openers.onOpenPlant?.(source.key);
      break;
    case "seed-stock":
      openers.onOpenSeedStock?.(source.key);
      break;
    case "money":
      openers.onOpenMoney?.(source.key);
      break;
    case "purchase":
      openers.onOpenPurchase?.(source.key);
      break;
    case "supplier":
      openers.onOpenSupplier?.(source.key);
      break;
    case "lifecycle": {
      const match = lifecycleKey.exec(source.key);
      if (match) {
        openers.onOpenLifecycle?.({
          kind: match[1] as LifecycleRef["kind"],
          id: match[2],
        });
      }
    }
  }
}

/** Opens a record an answer links to. Says whether there was somewhere to go. */
export function openRecord(openers: AskOpeners, record: AskRecord): boolean {
  switch (record.kind) {
    case "tray":
      openers.onOpenTray(record.key);
      return true;
    case "place":
      openers.onOpenPlace(record.key);
      return true;
    case "plant":
      openers.onOpenPlant?.(record.key);
      return !!openers.onOpenPlant;
    case "seed":
      openers.onOpenSeedStock?.(record.key);
      return !!openers.onOpenSeedStock;
  }
}
