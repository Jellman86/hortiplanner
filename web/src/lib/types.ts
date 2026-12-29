import type { components } from "../api/schema";
import { i18n } from "./i18n";

export type Schemas = components["schemas"];

/**
 * Runs an action, turning a lost connection into a message for the screen. The message is cleared first, by passing "",
 * so anything else `setProblem` does on a failure has to wait for words.
 */
export async function attempt(
  action: () => Promise<void>,
  setProblem: (message: string) => void,
) {
  setProblem("");

  try {
    await action();
  } catch {
    setProblem(i18n.m.common.offline);
  }
}

/** Empty boxes mean "not given". */
export function optional(value: string): string | null {
  return value.trim() === "" ? null : value.trim();
}
