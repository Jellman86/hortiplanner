import { pushSteps, replaceSteps, stepOf } from "./steps";

export interface WizardHistoryOptions<S extends number> {
  stepKey: string;
  trailKey: string;
  initialStep: S;
  /** Extra keys merged into every pushed or replaced wizard history entry. */
  extra?: () => Record<string, unknown>;
}

export interface WizardHistory<S extends number> {
  /** Reads the step from the current browser history entry, applying any pending root replacement. */
  readStep(fallback?: S): S;
  /** Reads the step trail stored on the current browser history entry. */
  readTrail(fallback?: S): S[];
  /** Writes the root entry for a wizard session at `step` (replacing or pushing). */
  start(step?: S, push?: boolean): void;
  /** Pushes `next` onto browser history, extending the current entry's trail. */
  push(next: S): void;
  /** Replaces the current history entry's step, updating the tail of its trail. */
  replace(next: S): void;
  /**
   * Moves to `target` (for example, from tapping a step chip).
   * - If `target` is already earlier in the current entry's trail, moves browser history back to it
   *   so browser Forward stays valid and Back never traps the person.
   * - If `target < current` and not in the trail, rewinds to the wizard's root entry and replaces it
   *   with `target`.
   * - If `target > current`, pushes `target` onto the trail.
   */
  jumpTo(target: S, current?: S): "history" | "replaced" | "pushed" | "noop";
  /**
   * Moves back from an in-page Back button toward `previousStep`.
   * - Uses `history.back()` when the entry immediately before this one is `previousStep`.
   * - Otherwise replaces the current entry with `previousStep` (for example after skipping a step).
   */
  back(previousStep: S): "history" | "replaced";
  /** Clears the wizard's step and trail keys from the current history entry. */
  clear(extraNulls?: Record<string, null>): void;
}

/**
 * Shared browser-history helper for multi-step wizards.
 * Keeps the truth of the step and the trail to it on each `history.state` entry itself,
 * rather than in a separate in-memory stack that drifts out of sync after Forward or Back.
 */
export function createWizardHistory<S extends number>(
  options: WizardHistoryOptions<S>,
): WizardHistory<S> {
  const { stepKey, trailKey, initialStep, extra } = options;
  let pendingRootStep: S | null = null;

  function extras(): Record<string, unknown> {
    return extra ? extra() : {};
  }

  function rawStep(fallback: S = initialStep): S {
    const value = stepOf<unknown>(stepKey);
    return typeof value === "number" ? (value as S) : fallback;
  }

  function readTrail(fallback: S = initialStep): S[] {
    const raw = stepOf<unknown>(trailKey);
    if (
      Array.isArray(raw) &&
      raw.length > 0 &&
      raw.every((item) => typeof item === "number")
    ) {
      return [...(raw as S[])];
    }
    return [rawStep(fallback)];
  }

  function readStep(fallback: S = initialStep): S {
    if (pendingRootStep !== null) {
      const target = pendingRootStep;
      pendingRootStep = null;
      replaceSteps({
        ...extras(),
        [stepKey]: target,
        [trailKey]: [target],
      });
      return target;
    }
    return rawStep(fallback);
  }

  function start(step: S = initialStep, push = false) {
    pendingRootStep = null;
    const payload = {
      ...extras(),
      [stepKey]: step,
      [trailKey]: [step],
    };
    if (push) {
      pushSteps(payload);
    } else {
      replaceSteps(payload);
    }
  }

  function push(next: S) {
    pendingRootStep = null;
    const trail = readTrail(initialStep);
    if (trail[trail.length - 1] === next) {
      replaceSteps({
        ...extras(),
        [stepKey]: next,
        [trailKey]: trail,
      });
      return;
    }
    pushSteps({
      ...extras(),
      [stepKey]: next,
      [trailKey]: [...trail, next],
    });
  }

  function replace(next: S) {
    pendingRootStep = null;
    const trail = readTrail(initialStep);
    const nextTrail = [...trail.slice(0, -1), next];
    replaceSteps({
      ...extras(),
      [stepKey]: next,
      [trailKey]: nextTrail,
    });
  }

  function jumpTo(
    target: S,
    current?: S,
  ): "history" | "replaced" | "pushed" | "noop" {
    const trail = readTrail(current ?? initialStep);
    const active = current ?? trail[trail.length - 1];
    if (target === active) {
      return "noop";
    }

    const idx = trail.slice(0, -1).lastIndexOf(target);
    if (idx >= 0) {
      const delta = trail.length - 1 - idx;
      if (delta === 1) {
        history.back();
      } else {
        history.go(-delta);
      }
      return "history";
    }

    if (target < active) {
      if (trail.length > 1) {
        pendingRootStep = target;
        const delta = trail.length - 1;
        if (delta === 1) {
          history.back();
        } else {
          history.go(-delta);
        }
        return "history";
      }
      replace(target);
      return "replaced";
    }

    push(target);
    return "pushed";
  }

  function back(previousStep: S): "history" | "replaced" {
    const trail = readTrail(initialStep);
    if (trail.length > 1 && trail[trail.length - 2] === previousStep) {
      history.back();
      return "history";
    }
    const idx = trail.slice(0, -1).lastIndexOf(previousStep);
    if (idx >= 0) {
      const delta = trail.length - 1 - idx;
      if (delta === 1) {
        history.back();
      } else {
        history.go(-delta);
      }
      return "history";
    }
    replace(previousStep);
    return "replaced";
  }

  function clear(extraNulls?: Record<string, null>) {
    pendingRootStep = null;
    replaceSteps({
      [stepKey]: null,
      [trailKey]: null,
      ...(extraNulls ?? {}),
    });
  }

  return {
    readStep,
    readTrail,
    start,
    push,
    replace,
    jumpTo,
    back,
    clear,
  };
}
