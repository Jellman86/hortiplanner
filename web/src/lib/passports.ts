/** Why a passport wasn't issued, in words, from the server's answer. */
export function passportProblems(status: number, problem?: string): string {
  switch (problem) {
    case "NotExamined":
      return "Examine the plants first, and tick to say so.";
    case "AuthorisationUnconfirmed":
      return "Confirm that your plant health authorisation is current today before issuing this passport.";
    case "TooMany":
      return "There aren't that many in this tray now. Check the number.";
    case "Changed":
      return "Part D has changed since this was opened, so nothing was issued. Check the passport above, then issue it.";
    case "CannotIssue":
      return "Something is stopping this passport being issued. Open it again to see what it is.";
    default:
      return status === 400
        ? "Please say where the plants are going, in under 200 letters."
        : "That couldn't be issued. Please try again.";
  }
}

/** What's still needed before a passport can be issued, or empty when it's ready. */
export function issueHint(state: {
  examined: boolean;
  issuedTo: string;
  quantity: number;
  available: number;
  blocked: boolean;
  authorisationNeedsConfirmation?: boolean;
  authorisationConfirmed?: boolean;
}): string {
  if (state.blocked) {
    return "Sort out what's missing above first.";
  }

  const needed = [
    state.issuedTo.trim() ? "" : "say where the plants are going",
    state.examined ? "" : "tick that you've examined them",
    state.authorisationNeedsConfirmation && !state.authorisationConfirmed
      ? "confirm your authorisation is current"
      : "",
  ].filter(Boolean);

  if (needed.length > 0) {
    const words =
      needed.length === 1
        ? needed[0]
        : `${needed.slice(0, -1).join(", ")} and ${needed[needed.length - 1]}`;
    return `To issue it, ${words}.`;
  }

  return state.quantity < 1 || state.quantity > state.available
    ? `It can cover between 1 and ${state.available} plants.`
    : "";
}
