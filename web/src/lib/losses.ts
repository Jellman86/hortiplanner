import { i18n } from "./i18n";

/** Plants lost for a reason, with trays lost before anyone counted them told apart, as they have no number. */
export function lossWords(plants: number, uncountedTrays: number): string {
  if (uncountedTrays === 0) {
    return String(plants);
  }

  if (plants > 0) {
    return i18n.plural(i18n.m.money.losses.uncountedTrays, uncountedTrays, {
      plants,
    });
  }

  return i18n.plural(i18n.m.money.losses.uncountedTrays2, uncountedTrays);
}
