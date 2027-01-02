import { isOn } from "./features.svelte";

const key = "hortiplanner.homeCountry";

/**
 * The country of origin to start from for plants and seed grown here. UK plant passports are for nurseries in Great
 * Britain. With them turned off the nursery could be anywhere, so it's whatever was chosen last on this device, or
 * empty for the person to choose, rather than a country put into the records that nobody picked.
 */
export function homeCountry(): string {
  if (isOn("Passports")) return "GB";
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/**
 * Whether a seed packet's country can be left blank. It has to be known for UK plant passports, unless the packet was
 * saved without one while they were off.
 */
export function canLeaveOriginBlank(savedOrigin?: string | null): boolean {
  return !isOn("Passports") || savedOrigin === "";
}

/** Remembers the country chosen for something grown here, to start from next time. */
export function rememberHomeCountry(code: string) {
  const country = code.trim().toUpperCase();
  if (isOn("Passports") || !/^[A-Z]{2}$/.test(country)) return;
  try {
    localStorage.setItem(key, country);
  } catch {
    // Without storage it's asked for each time.
  }
}
