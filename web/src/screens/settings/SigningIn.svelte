<script lang="ts">
  import ExternalSignIn from "./ExternalSignIn.svelte";
  import PageHeader from "../PageHeader.svelte";
  import SignInLevel from "./SignInLevel.svelte";
  import { i18n } from "../../lib/i18n";

  let { onBack }: { onBack: () => void } = $props();
</script>

<main>
  <PageHeader title={i18n.m.settings.signingIn.signingIn} />
  <p class="muted">
    {i18n.m.settings.signingIn.thisIsHowStaffGetInto}
  </p>

  <div class="split even">
    <section>
      <SignInLevel />
    </section>
    <section>
      <ExternalSignIn />
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
