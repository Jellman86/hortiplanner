<script lang="ts">
  import CalendarDays from "@lucide/svelte/icons/calendar-days";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import {
    addDays,
    addMonths,
    dayWords,
    isoDay,
    isWithin,
    longDay,
    monthGrid,
    monthName,
  } from "../lib/days";
  import { i18n, mondayWeekdays } from "../lib/i18n";

  // A day chosen with one tap for today or yesterday, or from a calendar for anything earlier.
  let {
    value = $bindable(),
    label,
    min = null,
    max = isoDay(new Date()),
    quickChoices = "past",
    unknown = $bindable(false),
    unknownLabel = undefined,
    disabled = false,
    onChoose,
    onUnknown,
  }: {
    value: string;
    label: string;
    min?: string | null;
    max?: string | null;
    quickChoices?: "past" | "none";
    unknown?: boolean;
    unknownLabel?: string;
    disabled?: boolean;
    onChoose?: (day: string) => void;
    onUnknown?: () => void;
  } = $props();

  const now = new Date();
  const today = isoDay(now);
  const yesterday = addDays(today, -1);
  const weekdays = $derived(mondayWeekdays(i18n.locale));

  let open = $state(false);
  let shown = $state(addMonths(today, 0));

  const quick = $derived(
    quickChoices === "none"
      ? []
      : [
          { day: today, words: i18n.m.common.dates.today },
          { day: yesterday, words: i18n.m.common.dates.yesterday },
        ].filter((item) => isWithin(item.day, min, max)),
  );
  const other = $derived(!quick.some((item) => item.day === value));
  const grid = $derived(monthGrid(shown));
  const canGoBack = $derived(!min || addDays(shown, -1) >= min);
  const canGoOn = $derived(!max || addMonths(shown, 1) <= max);
  // Month and year chosen straight from a list, so a date a year away is two taps, not twelve.
  const months = $derived.by(() => {
    const formatter = new Intl.DateTimeFormat(i18n.bcp47, {
      month: "short",
      timeZone: "UTC",
    });
    return Array.from({ length: 12 }, (_, index) =>
      formatter.format(new Date(Date.UTC(2026, index, 15, 12, 0, 0))),
    );
  });
  const thisYear = now.getFullYear();
  const years = $derived.by(() => {
    const first = min ? Number(min.slice(0, 4)) : thisYear - 10;
    const last = max ? Number(max.slice(0, 4)) : thisYear + 10;
    return Array.from(
      { length: last - first + 1 },
      (_, index) => first + index,
    );
  });

  function showMonth(year: number, month: number) {
    shown = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  }

  $effect(() => {
    if (disabled) {
      open = false;
    }
  });

  function toggle() {
    if (disabled) return;
    shown = addMonths(value || today, 0);
    open = !open;
  }

  function pick(day: string) {
    if (disabled) return;
    unknown = false;
    value = day;
    open = false;
    onChoose?.(day);
  }

  function pickUnknown() {
    if (disabled) return;
    unknown = true;
    value = "";
    open = false;
    onUnknown?.();
  }
</script>

<fieldset class="day-picker" {disabled}>
  <legend class="field-label">{label}</legend>
  <div class="day-choices">
    {#each quick as item (item.day)}
      <button
        type="button"
        {disabled}
        aria-pressed={!unknown && value === item.day}
        onclick={() => pick(item.day)}
      >
        {item.words}
      </button>
    {/each}
    <button
      type="button"
      {disabled}
      aria-pressed={!unknown && other && !!value}
      aria-expanded={open && !disabled}
      onclick={toggle}
    >
      <CalendarDays size={18} aria-hidden="true" />
      {!unknown && other && value
        ? dayWords(value, now)
        : quick.length === 0
          ? i18n.m.nav.dayPicker.chooseDate
          : i18n.m.nav.dayPicker.anotherDay}
    </button>
    {#if unknownLabel}
      <button
        type="button"
        {disabled}
        aria-pressed={unknown}
        onclick={pickUnknown}
      >
        {unknownLabel}
      </button>
    {/if}
  </div>

  {#if open && !disabled}
    <div class="calendar">
      <div class="calendar-head">
        <button
          type="button"
          class="secondary"
          aria-label={i18n.m.nav.dayPicker.previousMonth}
          disabled={!canGoBack}
          onclick={() => (shown = addMonths(shown, -1))}
        >
          <ChevronLeft size={20} />
        </button>
        <span class="calendar-month" aria-live="polite">
          <select
            aria-label={i18n.m.nav.dayPicker.monthAria}
            value={Number(shown.slice(5, 7)) - 1}
            onchange={(event) =>
              showMonth(
                Number(shown.slice(0, 4)),
                Number(event.currentTarget.value),
              )}
          >
            {#each months as name, index (index)}
              <option value={index}>{name}</option>
            {/each}
          </select>
          <select
            class="calendar-year"
            aria-label={i18n.m.nav.dayPicker.yearAria}
            value={Number(shown.slice(0, 4))}
            onchange={(event) =>
              showMonth(
                Number(event.currentTarget.value),
                Number(shown.slice(5, 7)) - 1,
              )}
          >
            {#each years as year (year)}
              <option value={year}>{year}</option>
            {/each}
          </select>
          <span class="visually-hidden">{monthName(shown)}</span>
        </span>
        <button
          type="button"
          class="secondary"
          aria-label={i18n.m.nav.dayPicker.nextMonth}
          disabled={!canGoOn}
          onclick={() => (shown = addMonths(shown, 1))}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div class="calendar-grid">
        {#each weekdays as weekday, index (index)}
          <span class="calendar-weekday" aria-hidden="true">
            {weekday.slice(0, 1)}
          </span>
        {/each}
        {#each grid as day, index (day ?? `blank-${index}`)}
          {#if day}
            <button
              type="button"
              aria-pressed={day === value}
              aria-current={day === today ? "date" : undefined}
              aria-label={longDay(day)}
              disabled={!isWithin(day, min, max)}
              onclick={() => pick(day)}
            >
              {Number(day.slice(8))}
            </button>
          {:else}
            <span></span>
          {/if}
        {/each}
      </div>
    </div>
  {/if}
</fieldset>
