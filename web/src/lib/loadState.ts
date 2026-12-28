import { i18n } from "./i18n";

export type LoadStatus = "loading" | "failed" | "loaded";

export class LoadFailure extends Error {
  readonly status: number | null;

  constructor(
    message = i18n.m.common.serverProblem,
    status: number | null = null,
  ) {
    super(message);
    this.name = "LoadFailure";
    this.status = status;
  }
}

/**
 * Unwraps an openapi-fetch response for a screen load. Throws LoadFailure when the HTTP status is not OK
 * or the payload is missing, so failed loads never look like empty data.
 */
export function expectLoaded<T>(
  result: { data?: T; response: Response },
  failedMessage = i18n.m.common.serverProblem,
): T {
  if (!result.response.ok || result.data === undefined) {
    throw new LoadFailure(failedMessage, result.response.status);
  }
  return result.data;
}
