export interface CredentialChallenge {
  reason: "RecentSignInRequired" | "PersonalSignInRequired";
  hasPassword: boolean;
}

function parseCredentialBody(
  error: unknown,
): { problem?: unknown; detail?: unknown; hasPassword?: unknown } | null {
  if (typeof error === "string") {
    try {
      return JSON.parse(error) as {
        problem?: unknown;
        detail?: unknown;
        hasPassword?: unknown;
      };
    } catch {
      return null;
    }
  }
  if (error && typeof error === "object") {
    return error as {
      problem?: unknown;
      detail?: unknown;
      hasPassword?: unknown;
    };
  }
  return null;
}

/** Reads the server's structured refusal problem code, if any. */
export function readCredentialProblem(error: unknown): string | null {
  const parsed = parseCredentialBody(error);
  return typeof parsed?.problem === "string" ? parsed.problem : null;
}

/** Reads the server's plain-English refusal detail, if any. */
export function readProblemDetail(error: unknown): string | null {
  const parsed = parseCredentialBody(error);
  return typeof parsed?.detail === "string" && parsed.detail.trim()
    ? parsed.detail
    : null;
}

/**
 * Reads a 403 refusal from PersonalCredentialFilter so screens can offer an inline password check
 * instead of guessing a misleading validation error.
 */
export function readCredentialChallenge(
  response: Response,
  error: unknown,
): CredentialChallenge | null {
  if (response.status !== 403) {
    return null;
  }

  const parsed = parseCredentialBody(error);
  if (
    parsed?.problem === "RecentSignInRequired" ||
    parsed?.problem === "PersonalSignInRequired"
  ) {
    return {
      reason: parsed.problem,
      hasPassword: Boolean(parsed.hasPassword),
    };
  }

  return null;
}
