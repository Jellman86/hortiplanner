/** Time limits so a hanging signal falls back to cached data or the offline queue quickly. */
export const bootTimeoutMs = 4_000;
export const lookupTimeoutMs = 5_000;
export const saveTimeoutMs = 10_000;
export const photoTimeoutMs = 15_000;

/** Runs an asynchronous request with an AbortSignal time limit and always clears the timer afterwards. */
export function withTimeout<T>(
  ms: number,
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return run(controller.signal).finally(() => clearTimeout(timer));
}
