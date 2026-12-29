import { onDestroy } from "svelte";
import {
  clearFullStorageRetryKeys,
  recordForCurrentPerson,
  recordWork,
  undoWork,
} from "./queue";
import type { Outcome, WorkRequest } from "./work";

/**
 * Ties saves started on a screen to that screen staying open. If the person leaves
 * mid-save (Back, another tab or another screen), a 400/409 refusal goes into the
 * "couldn't be saved" list instead of disappearing into an unmounted screen.
 */
export function useScreenWork(isVisible: () => boolean = () => true) {
  let mounted = true;
  const fullStorageKeys = new Set<string>();
  onDestroy(() => {
    mounted = false;
    if (fullStorageKeys.size > 0) {
      clearFullStorageRetryKeys(fullStorageKeys);
      fullStorageKeys.clear();
    }
  });
  const isOpen = () => mounted && isVisible();
  const options = {
    canShowRefusal: isOpen,
    onFullStorageRetryKey: (key: string) => {
      fullStorageKeys.add(key);
    },
  };

  return {
    isOpen,
    record: (item: WorkRequest, description?: string): Promise<Outcome> =>
      recordWork(item, description, options),
    undo: (
      eventId: string,
      description?: string,
      containerId?: string,
    ): Promise<Outcome> =>
      undoWork(eventId, description, {
        ...options,
        ...(containerId ? { containerId } : {}),
      }),
    forCurrentPerson: () => recordForCurrentPerson(options),
  };
}
