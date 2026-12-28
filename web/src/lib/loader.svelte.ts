import { i18n } from "./i18n";
import { LoadFailure, type LoadStatus } from "./loadState";

export interface Loader {
  readonly status: LoadStatus;
  readonly loading: boolean;
  readonly failed: boolean;
  readonly loaded: boolean;
  readonly reloadFailed: boolean;
  readonly problem: string;
  /**
   * Runs a load action. Tracks loading -> loaded / failed cleanly, ignoring stale responses from
   * superseded calls. When reset is true, always moves through loading and can transition to failed
   * even after an earlier load succeeded (useful when changing filters or periods).
   */
  run: (
    action: () => Promise<void>,
    options?: { failedMessage?: string; reset?: boolean },
  ) => Promise<boolean>;
  /** Sets a loaded state immediately (e.g. from offline cache). */
  markLoaded: () => void;
  /** Sets a failed state with a specific message. */
  markFailed: (message: string) => void;
}

/** Three-state screen loader: loading, failed, or loaded. */
export function createLoader(
  defaultFailedMessage?: string | (() => string),
): Loader {
  let status = $state<LoadStatus>("loading");
  let problem = $state("");
  let generation = 0;

  async function run(
    action: () => Promise<void>,
    options: { failedMessage?: string; reset?: boolean } = {},
  ): Promise<boolean> {
    const {
      failedMessage = (typeof defaultFailedMessage === "function"
        ? defaultFailedMessage()
        : defaultFailedMessage) ?? i18n.m.common.serverProblem,
      reset = false,
    } = options;
    const current = ++generation;

    if (reset || status !== "loaded") {
      status = "loading";
    }
    problem = "";

    try {
      await action();
      if (current !== generation) {
        return false;
      }
      status = "loaded";
      return true;
    } catch (error) {
      if (current !== generation) {
        return false;
      }
      const base =
        error instanceof LoadFailure
          ? error.message || failedMessage
          : i18n.m.common.offline;
      if (reset || status !== "loaded") {
        status = "failed";
        problem = base;
      } else {
        problem = i18n.t(i18n.m.common.mayBeOutOfDate, { base });
      }
      return false;
    }
  }

  return {
    get status() {
      return status;
    },
    get loading() {
      return status === "loading";
    },
    get failed() {
      return status === "failed";
    },
    get loaded() {
      return status === "loaded";
    },
    get reloadFailed() {
      return status === "loaded" && problem.length > 0;
    },
    get problem() {
      return problem;
    },
    run,
    markLoaded() {
      generation += 1;
      status = "loaded";
      problem = "";
    },
    markFailed(message: string) {
      generation += 1;
      status = "failed";
      problem = message;
    },
  };
}
