export type AppIconId =
  | "ledger"
  | "hydrangea"
  | "potting"
  | "glasshouse"
  | "seed-packet"
  | "shield"
  | "tomato"
  | "sweet-pea"
  | "pepper"
  | "salvia";

export interface AppIconChoice {
  id: AppIconId;
  label: string;
  src: string;
}

export const appIconKey = "hortiplanner.appIcon";

export const appIcons: readonly AppIconChoice[] = [
  { id: "ledger", label: "Linen ledger", src: "/icons/ledger.png" },
  { id: "hydrangea", label: "Hydrangea", src: "/icons/hydrangea.png" },
  { id: "potting", label: "Pot and trowel", src: "/icons/potting.png" },
  { id: "glasshouse", label: "Glasshouse", src: "/icons/glasshouse.png" },
  { id: "seed-packet", label: "Seed packet", src: "/icons/seed-packet.png" },
  { id: "shield", label: "Plant health", src: "/icons/shield.png" },
  { id: "tomato", label: "Tomato", src: "/icons/tomato.png" },
  { id: "sweet-pea", label: "Sweet pea", src: "/icons/sweet-pea.png" },
  { id: "pepper", label: "Pepper", src: "/icons/pepper.png" },
  { id: "salvia", label: "Salvia", src: "/icons/salvia.png" },
];

const byId = new Map<string, AppIconChoice>(
  appIcons.map((choice) => [choice.id, choice]),
);

export function parseAppIcon(value: string | null | undefined): AppIconId {
  return value && byId.has(value) ? (value as AppIconId) : "ledger";
}

export function appIconUrl(id: AppIconId): string {
  return byId.get(id)?.src ?? "/icons/ledger.png";
}

function readStored(): AppIconId {
  try {
    return parseAppIcon(localStorage.getItem(appIconKey));
  } catch {
    return "ledger";
  }
}

function writeStored(id: AppIconId) {
  try {
    localStorage.setItem(appIconKey, id);
  } catch {
    // Private windows can refuse storage; the icon still changes for this session.
  }
}

function replaceHeadLink(
  rel: "icon" | "shortcut icon" | "apple-touch-icon",
  href: string,
  extra?: { type?: string; sizes?: string },
) {
  const selector = `link[rel="${rel}"]`;
  if (
    typeof document.head !== "undefined" &&
    document.head &&
    typeof document.createElement === "function" &&
    typeof document.querySelectorAll === "function"
  ) {
    // Replacing the <link> node rather than mutating href in-place forces Safari and WebKit to repaint the favicon.
    for (const existing of document.querySelectorAll(selector)) {
      existing.remove();
    }
    const fresh = document.createElement("link");
    fresh.rel = rel;
    if (extra?.type) {
      fresh.type = extra.type;
    }
    if (extra?.sizes) {
      fresh.setAttribute("sizes", extra.sizes);
    }
    fresh.setAttribute("href", href);
    document.head.appendChild(fresh);
    return;
  }

  const link = document.querySelector<HTMLLinkElement>(selector);
  if (link) {
    link.href = href;
  }
}

function syncHeadLinks(id: AppIconId) {
  if (typeof document === "undefined") {
    return;
  }

  const href = appIconUrl(id);
  replaceHeadLink("icon", href, { type: "image/png", sizes: "192x192" });
  replaceHeadLink("shortcut icon", href, { type: "image/png" });
  replaceHeadLink("apple-touch-icon", href);
}

/** Reactive app icon preference shared across the sidebar, mobile bar, sign-in screens and browser tab. */
export const appIcon = $state<{ id: AppIconId }>({ id: readStored() });

export function currentAppIconSrc(): string {
  return appIconUrl(appIcon.id);
}

export function chooseAppIcon(id: AppIconId) {
  const valid = parseAppIcon(id);
  appIcon.id = valid;
  writeStored(valid);
  syncHeadLinks(valid);
}

export function initAppIcon() {
  appIcon.id = readStored();
  syncHeadLinks(appIcon.id);
}
