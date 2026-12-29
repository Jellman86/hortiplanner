import { i18n } from "./i18n";

/** The lists whose entries are archived rather than deleted, so older records keep their meaning. */
export type ArchivableList = "plants" | "pot-sizes" | "suppliers" | "locations";

interface Entry {
  id: string;
  name?: string;
  commonName?: string;
  variety?: string | null;
  archived: boolean;
}

export interface Archived {
  id: string;
  name: string;
}

/** Plain words for why a place can't stop being used. */
export function refusalWords(problem: string, count: number): string {
  const a = i18n.m.production.archive;
  if (problem === "HasPlaces") {
    return i18n.plural(a.refusalHasPlaces, count);
  }

  if (problem === "HasSeedStock") {
    return i18n.plural(a.refusalHasSeedStock, count);
  }

  return i18n.plural(a.refusalHasTrays, count);
}

export type StopUsingOutcome =
  | { status: "archived" }
  | { status: "cancelled" }
  | { status: "refused"; reason: string };

/**
 * Asks, then stops an entry being offered. Reports whether it was archived,
 * cancelled by the person, or refused with a plain reason.
 */
export async function stopUsing(
  list: ArchivableList,
  id: string,
  name: string,
): Promise<StopUsingOutcome> {
  const a = i18n.m.production.archive;
  if (!confirm(i18n.t(a.confirmStopUsing, { name }))) {
    return { status: "cancelled" };
  }

  const response = await fetch(`/api/${list}/${id}/archive`, {
    method: "POST",
  });

  if (response.status === 409) {
    const refused = (await response.json()) as {
      problem: string;
      count: number;
    };
    return {
      status: "refused",
      reason: i18n.t(a.cannotStopYet, {
        name,
        reason: refusalWords(refused.problem, refused.count),
      }),
    };
  }

  return response.ok
    ? { status: "archived" }
    : { status: "refused", reason: a.failed };
}

export async function restore(
  list: ArchivableList,
  id: string,
): Promise<boolean> {
  const response = await fetch(`/api/${list}/${id}/restore`, {
    method: "POST",
  });
  return response.ok;
}

export async function listArchived(list: ArchivableList): Promise<Archived[]> {
  const response = await fetch(`/api/${list}?includeArchived=true`);
  const entries = response.ok ? ((await response.json()) as Entry[]) : [];

  return entries
    .filter((entry) => entry.archived)
    .map((entry) => ({
      id: entry.id,
      name:
        entry.name ??
        (entry.variety
          ? `${entry.commonName} '${entry.variety}'`
          : (entry.commonName ?? "")),
    }));
}
