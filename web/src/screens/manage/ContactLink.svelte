<script lang="ts">
  import Mail from "@lucide/svelte/icons/mail";
  import Phone from "@lucide/svelte/icons/phone";
  import { telephoneLink } from "../../lib/telephone";

  // A phone number or email address that rings or writes to it when pressed.
  let {
    phone = null,
    email = null,
  }: { phone?: string | null; email?: string | null } = $props();
</script>

{#if phone}
  <a class="small-button contact-link" href={telephoneLink(phone)}>
    <Phone size={16} aria-hidden="true" />
    <span>{phone}</span>
  </a>
{:else if email}
  <a class="small-button contact-link" href="mailto:{email}">
    <Mail size={16} aria-hidden="true" />
    <span>{email}</span>
  </a>
{/if}

<style>
  .contact-link {
    max-width: 100%;
  }

  .contact-link span {
    min-width: 0;
    overflow-wrap: anywhere;
    text-align: left;
  }
</style>
