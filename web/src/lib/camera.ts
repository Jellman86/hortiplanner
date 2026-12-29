import { i18n } from "./i18n";

/** Why the camera didn't start, and what to do about it. The code and the search sit just below these words. */
export function cameraProblem(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return i18n.m.home.camera.problems.notAllowed;
    case "NotFoundError":
    case "OverconstrainedError":
      return i18n.m.home.camera.problems.notFound;
    case "NotReadableError":
    case "AbortError":
      return i18n.m.home.camera.problems.inUse;
    default:
      return i18n.m.home.camera.problems.generic;
  }
}
