<script lang="ts">
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import Bug from "@lucide/svelte/icons/bug";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Droplets from "@lucide/svelte/icons/droplets";
  import FileText from "@lucide/svelte/icons/file-text";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
  import Hash from "@lucide/svelte/icons/hash";
  import Layers from "@lucide/svelte/icons/layers";
  import MapPin from "@lucide/svelte/icons/map-pin";
  import Package from "@lucide/svelte/icons/package";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import Scissors from "@lucide/svelte/icons/scissors";
  import SearchCheck from "@lucide/svelte/icons/search-check";
  import ShieldAlert from "@lucide/svelte/icons/shield-alert";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import ShoppingCart from "@lucide/svelte/icons/shopping-cart";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Stamp from "@lucide/svelte/icons/stamp";
  import Tag from "@lucide/svelte/icons/tag";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import type { TimelineIconKey } from "../../lib/timelineIcons";

  let {
    icon,
    size = 15,
  }: {
    icon: TimelineIconKey;
    size?: number;
  } = $props();
</script>

{#if icon === "gap"}
  <TriangleAlert {size} aria-hidden="true" />
{:else if icon === "purchase"}
  <ReceiptText {size} aria-hidden="true" />
{:else if icon === "seed-stock"}
  <Package {size} aria-hidden="true" />
{:else if icon === "confirm"}
  <CheckCircle2 {size} aria-hidden="true" />
{:else if icon === "finish"}
  <CheckCircle2 {size} aria-hidden="true" />
{:else if icon === "discard" || icon === "lost"}
  <Trash2 {size} aria-hidden="true" />
{:else if icon === "adjust"}
  <ArrowUpDown {size} aria-hidden="true" />
{:else if icon === "sown"}
  <Sprout {size} aria-hidden="true" />
{:else if icon === "arrived"}
  <PackageOpen {size} aria-hidden="true" />
{:else if icon === "cuttings"}
  <Scissors {size} aria-hidden="true" />
{:else if icon === "germinated"}
  <Flower2 {size} aria-hidden="true" />
{:else if icon === "pricked-out"}
  <GitCommitVertical {size} aria-hidden="true" />
{:else if icon === "potted-on"}
  <Layers {size} aria-hidden="true" />
{:else if icon === "moved"}
  <MapPin {size} aria-hidden="true" />
{:else if icon === "treated"}
  <Droplets {size} aria-hidden="true" />
{:else if icon === "health-hold"}
  <ShieldAlert {size} aria-hidden="true" />
{:else if icon === "health-problem"}
  <Bug {size} aria-hidden="true" />
{:else if icon === "health-clear"}
  <SearchCheck {size} aria-hidden="true" />
{:else if icon === "health-released" || icon === "passport-received"}
  <ShieldCheck {size} aria-hidden="true" />
{:else if icon === "note"}
  <FileText {size} aria-hidden="true" />
{:else if icon === "ready"}
  <Tag {size} aria-hidden="true" />
{:else if icon === "sold"}
  <ShoppingCart {size} aria-hidden="true" />
{:else if icon === "passport-issued"}
  <Stamp {size} aria-hidden="true" />
{:else if icon === "cost"}
  <PoundSterling {size} aria-hidden="true" />
{:else}
  <Hash {size} aria-hidden="true" />
{/if}
