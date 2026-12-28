<script lang="ts">
  // The app's icon, drawn here rather than fetched, so it's sharp at any size and still shows with no signal. The same
  // drawing for home screens and browser tabs is in scripts/app-icon/icon.svg.
  let {
    size,
    plain = false,
    class: className = "",
  }: {
    size: number;
    /** The letter by itself, for the dark green bars, where a green square behind it would look like a patch. */
    plain?: boolean;
    class?: string;
  } = $props();
</script>

<svg
  class={["app-logo", className]}
  viewBox={plain ? "106 106 300 300" : "76 76 360 360"}
  width={size}
  height={size}
  aria-hidden="true"
>
  {#if !plain}
    <!-- See-through on dark pages, for the same reason. -->
    <rect
      x="76"
      y="76"
      width="360"
      height="360"
      rx="80"
      fill="var(--logo-square)"
    />
  {/if}
  <g fill="#f5f2e9">
    <path
      d="M112 120H230V134C210 136 200 146 200 166V346C200 366 210 376 230 378V392H112V378C132 376 142 366 142 346V166C142 146 132 136 112 134Z"
    />
    <path
      d="M282 120H400V134C380 136 370 146 370 166V346C370 366 380 376 400 378V392H282V378C302 376 312 366 312 346V166C312 146 302 136 282 134Z"
    />
    <path d="M196 266H316V286H196Z" />
  </g>
  <path
    fill="none"
    stroke="#9bc98c"
    stroke-width="10"
    stroke-linecap="round"
    d="M256 262V217"
  />
  <path
    fill="#9bc98c"
    d="M256 212C240 216 214 206 208 176C234 168 254 188 256 212ZM256 212C258 188 278 168 304 176C298 206 272 216 256 212Z"
  />
</svg>
