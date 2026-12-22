/** Why the camera didn't start, and what to do about it. The code and the search sit just below these words. */
export function cameraProblem(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Hortiplanner isn't allowed to use the camera. You can type the code or search for the tray below. To scan instead, allow the camera in your browser's settings, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "We couldn't find a camera on this device. You can type the code or search for the tray below.";
    case "NotReadableError":
    case "AbortError":
      return "The camera didn't start, and another app may be using it. You can type the code or search for the tray below, or close the other app and try again.";
    default:
      return "The camera didn't start. You can type the code or search for the tray below, or try the camera again.";
  }
}
