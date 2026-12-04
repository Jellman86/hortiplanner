/** The purchased pepper and tomato seed most likely to need a passport in this nursery. */
export function promptForSeedPassport(
  botanicalName: string | null | undefined,
  commonName: string | null | undefined,
): boolean {
  return (
    /^\s*(?:capsicum\b|solanum\s+lycopersicum\b|lycopersicon\s+esculentum\b)/iu.test(
      botanicalName ?? "",
    ) ||
    /\b(?:chill?i(?:es)?|peppers?|tomato(?:es)?)\b/iu.test(commonName ?? "")
  );
}
