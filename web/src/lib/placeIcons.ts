import Box from "@lucide/svelte/icons/box";
import Fence from "@lucide/svelte/icons/fence";
import LandPlot from "@lucide/svelte/icons/land-plot";
import LayoutGrid from "@lucide/svelte/icons/layout-grid";
import MapPin from "@lucide/svelte/icons/map-pin";
import Rows3 from "@lucide/svelte/icons/rows-3";
import Shrub from "@lucide/svelte/icons/shrub";
import Snowflake from "@lucide/svelte/icons/snowflake";
import Store from "@lucide/svelte/icons/store";
import Tent from "@lucide/svelte/icons/tent";
import Warehouse from "@lucide/svelte/icons/warehouse";
import type { PlaceKind } from "./places";

/** What stands in for a place's photo when it has none: a picture of its kind. */
const icons: Partial<Record<NonNullable<PlaceKind>, typeof MapPin>> = {
  Site: Fence,
  Greenhouse: Warehouse,
  Polytunnel: Tent,
  Bench: Rows3,
  Bay: LayoutGrid,
  StandingBed: Shrub,
  ColdFrame: Snowflake,
  SalesArea: Store,
  Area: LandPlot,
  SeedBox: Box,
  SeedStore: Warehouse,
};

export const placeIcon = (kind: PlaceKind): typeof MapPin =>
  (kind && icons[kind]) || MapPin;
