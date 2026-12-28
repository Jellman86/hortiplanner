// Screens that open without a signal on a walk-round phone (including New batch and Plant health check forms, even
// though saving them still needs a connection). Listing their chunks in sw-assets.json lets the service worker stage
// them for offline use without downloading maps, figures or settings on first open.
export const offlineScreens = [
  "/src/screens/work/ContainerView.svelte",
  "/src/screens/work/PlaceView.svelte",
  "/src/screens/work/MoveMany.svelte",
  "/src/screens/work/Camera.svelte",
  "/src/screens/work/StartBatch.svelte",
  "/src/screens/work/HealthCheckWizard.svelte",
];

export interface BundleChunkLike {
  type: string;
  fileName: string;
  facadeModuleId?: string | null;
  moduleIds?: readonly string[];
  imports?: readonly string[];
  viteMetadata?: { importedCss?: Set<string> };
}

/** Collects every JS/CSS file needed by the offline screens, including shared chunks with facadeModuleId === null. */
export function collectOfflineAssets(
  bundle: Record<string, BundleChunkLike>,
): string[] {
  const assets = new Set<string>();
  const visited = new Set<string>();

  const addChunk = (fileName: string) => {
    if (visited.has(fileName) || /leaflet|geoman/i.test(fileName)) {
      return;
    }
    visited.add(fileName);
    const item = bundle[fileName];
    if (!item || item.type !== "chunk") {
      return;
    }
    assets.add(`/${item.fileName}`);
    const css = item.viteMetadata?.importedCss;
    if (css) {
      for (const cssFile of css) {
        if (!/leaflet|geoman/i.test(cssFile)) {
          assets.add(`/${cssFile}`);
        }
      }
    }
    for (const imported of item.imports ?? []) {
      addChunk(imported);
    }
  };

  for (const [fileName, item] of Object.entries(bundle)) {
    if (item.type !== "chunk") {
      continue;
    }
    const ids = [item.facadeModuleId, ...(item.moduleIds ?? [])].filter(
      (id): id is string => typeof id === "string",
    );
    if (
      ids.some((raw) => {
        const id = raw.replace(/\\/g, "/");
        return offlineScreens.some((suffix) => id.endsWith(suffix));
      })
    ) {
      addChunk(fileName);
    }
  }

  return [...assets].sort();
}
