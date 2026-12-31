import { untrack } from "svelte";
import { formatNumber, i18n } from "./i18n";
import { currentPageEntryAssets, entryAssetsDiffer } from "./lazy";

let ready = $state(false);
let dismissed = $state(false);
let revealed = $state(false);
let reopenPrompts = $state(0);
let fieldFocused = false;
let revealScheduled = false;
let autoFocusedElement: Element | null = null;
let swListening = false;
let focusListening = false;
let swMessageHandler: ((event: MessageEvent) => void) | null = null;
let swControllerHandler: (() => void) | null = null;
let focusInHandler: ((event: FocusEvent) => void) | null = null;
let focusOutHandler: ((event: FocusEvent) => void) | null = null;
let interactHandler: ((event: Event) => void) | null = null;

function isEditableField(el: Element | null): boolean {
  if (!el) return false;
  if (el.matches("input, textarea, select")) {
    return true;
  }
  return el instanceof HTMLElement && el.isContentEditable;
}

function scheduleReveal(): void {
  if (revealScheduled) {
    return;
  }
  revealScheduled = true;
  queueMicrotask(() => {
    revealScheduled = false;
    if (!fieldFocused && ready && !dismissed) {
      revealed = true;
    }
  });
}

function syncFieldFocus(
  active: Element | null = currentActiveElement(),
  deferReveal = false,
): void {
  fieldFocused = isEditableField(active) && active !== autoFocusedElement;
  if (!fieldFocused && ready && !dismissed && !revealed) {
    if (deferReveal) {
      scheduleReveal();
    } else {
      revealed = true;
    }
  }
}

function currentActiveElement(): Element | null {
  return typeof document === "undefined" ? null : document.activeElement;
}

function startFocusWatch(): void {
  if (focusListening || typeof document === "undefined") {
    return;
  }
  focusListening = true;
  focusInHandler = (event: FocusEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target !== autoFocusedElement) {
      autoFocusedElement = null;
    }
    // Defer reactive reveal out of DOM focus events that can fire synchronously during Svelte unmounts.
    syncFieldFocus(target ?? currentActiveElement(), true);
  };
  focusOutHandler = (event: FocusEvent) => {
    const next =
      event.relatedTarget instanceof Element ? event.relatedTarget : null;
    if (next !== autoFocusedElement) {
      autoFocusedElement = null;
    }
    syncFieldFocus(next, true);
  };
  interactHandler = (event: Event) => {
    if (
      autoFocusedElement &&
      event.target instanceof Element &&
      event.target === autoFocusedElement
    ) {
      autoFocusedElement = null;
      syncFieldFocus(currentActiveElement(), true);
    }
  };
  document.addEventListener("focusin", focusInHandler, true);
  document.addEventListener("focusout", focusOutHandler, true);
  document.addEventListener("input", interactHandler, true);
  document.addEventListener("pointerdown", interactHandler, true);
  syncFieldFocus();
}

export const appUpdate = {
  get ready() {
    return ready;
  },
  get dismissed() {
    return dismissed;
  },
  get reopenPromptVisible() {
    return reopenPrompts > 0;
  },
  get showBanner() {
    return ready && revealed && !dismissed && reopenPrompts === 0;
  },
};

/** Marks programmatic focus on the empty desktop scan box so idle Record work still shows update notices. */
export function noteAutoFocusedScanBox(el: HTMLInputElement | null): void {
  autoFocusedElement = el && el.value.length === 0 ? el : null;
}

/** Whether Record work put the cursor in this box itself, rather than the person choosing it. */
export function isAutoFocused(el: Element): boolean {
  return el === autoFocusedElement;
}

/** Builds localised wording for the update-ready banner, including unsaved work and photo warnings. */
export function updateReadyMessage(
  waitingWork: number,
  pendingPhotos: number,
): string {
  const m = i18n.m.common.appUpdate;
  const parts = [m.ready];
  if (waitingWork > 0) {
    parts.push(m.waitingWork);
  }
  if (pendingPhotos > 0) {
    parts.push(
      i18n.plural(m.pendingPhotos, pendingPhotos, {
        count: formatNumber(pendingPhotos, i18n.locale),
      }),
    );
  }
  return parts.join(" ");
}

/** Marks a screen-level reopen prompt as visible so the top update-ready banner stays hidden alongside it. */
export function registerReopenPrompt(): () => void {
  untrack(() => {
    reopenPrompts += 1;
  });
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    untrack(() => {
      reopenPrompts = Math.max(0, reopenPrompts - 1);
    });
  };
}

export function markUpdateReady(): void {
  startFocusWatch();
  ready = true;
  dismissed = false;
  syncFieldFocus();
}

export function dismissUpdateBanner(): void {
  dismissed = true;
  revealed = false;
}

export async function getActiveServiceWorker(): Promise<ServiceWorker | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  const sw = navigator.serviceWorker;
  if (sw.controller) {
    return sw.controller;
  }
  try {
    const reg =
      typeof sw.getRegistration === "function"
        ? await sw.getRegistration()
        : undefined;
    if (reg?.active) {
      return reg.active;
    }
  } catch {
    // Ignore registration lookup failures.
  }
  return null;
}

export function sendServiceWorkerMessage<T>(
  worker: ServiceWorker,
  message: Record<string, unknown>,
  timeoutMs = 5000,
): Promise<T | null> {
  return new Promise((resolve) => {
    if (typeof MessageChannel === "undefined") {
      resolve(null);
      return;
    }
    const channel = new MessageChannel();
    let settled = false;
    const finish = (value: T | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      channel.port1.onmessage = null;
      channel.port1.close();
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    channel.port1.onmessage = (event: MessageEvent) => {
      finish((event.data as T) ?? null);
    };
    try {
      worker.postMessage(message, [channel.port2]);
    } catch {
      finish(null);
    }
  });
}

/** Asks the service worker whether its active stored release is newer than the page currently running. */
export async function checkStoredReleaseUpdate(): Promise<boolean> {
  startFocusWatch();
  const running = currentPageEntryAssets();
  if (running.length === 0) {
    return ready;
  }
  const worker = await getActiveServiceWorker();
  if (!worker) {
    return ready;
  }
  const reply = await sendServiceWorkerMessage<{
    updateReady?: boolean;
    entryAssets?: string[];
  }>(worker, {
    type: "hortiplanner:check-update",
    entryAssets: running,
  });
  if (reply?.updateReady) {
    ready = true;
    syncFieldFocus();
    return true;
  }
  return ready;
}

/** Begins listening for service-worker update messages as early as possible so slow page loads never miss them. */
export function startAppUpdateWatch(): void {
  startFocusWatch();
  if (
    swListening ||
    typeof navigator === "undefined" ||
    !("serviceWorker" in navigator)
  ) {
    return;
  }
  swListening = true;
  swMessageHandler = (event: MessageEvent) => {
    const data = event.data as
      { type?: string; entryAssets?: unknown } | undefined;
    if (data?.type !== "hortiplanner:update-ready") {
      return;
    }
    const running = currentPageEntryAssets();
    const announced = Array.isArray(data.entryAssets)
      ? data.entryAssets.filter((x): x is string => typeof x === "string")
      : [];
    // If the message includes entry assets and this page is already running them, don't ask to reload.
    if (
      running.length > 0 &&
      announced.length > 0 &&
      !entryAssetsDiffer(running, announced)
    ) {
      return;
    }
    markUpdateReady();
  };
  swControllerHandler = () => {
    void checkStoredReleaseUpdate();
  };
  navigator.serviceWorker.addEventListener("message", swMessageHandler);
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    swControllerHandler,
  );
  void checkStoredReleaseUpdate();
}

export function resetAppUpdateForTests(): void {
  if (
    swListening &&
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator
  ) {
    if (swMessageHandler) {
      navigator.serviceWorker.removeEventListener("message", swMessageHandler);
    }
    if (swControllerHandler) {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        swControllerHandler,
      );
    }
  }
  if (focusListening && typeof document !== "undefined") {
    if (focusInHandler) {
      document.removeEventListener("focusin", focusInHandler, true);
    }
    if (focusOutHandler) {
      document.removeEventListener("focusout", focusOutHandler, true);
    }
    if (interactHandler) {
      document.removeEventListener("input", interactHandler, true);
      document.removeEventListener("pointerdown", interactHandler, true);
    }
  }
  swListening = false;
  focusListening = false;
  swMessageHandler = null;
  swControllerHandler = null;
  focusInHandler = null;
  focusOutHandler = null;
  interactHandler = null;
  autoFocusedElement = null;
  fieldFocused = false;
  revealScheduled = false;
  ready = false;
  dismissed = false;
  revealed = false;
  reopenPrompts = 0;
}
