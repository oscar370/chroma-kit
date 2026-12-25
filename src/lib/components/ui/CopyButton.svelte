<script lang="ts">
  import { CheckIcon, CopyIcon } from "@lucide/svelte";
  import { CopyFeedback } from "./copy-feedback.svelte";

  type Props = {
    text: string;
    disabled?: boolean;
  };

  let { text, disabled = false }: Props = $props();

  const feedback = new CopyFeedback();
</script>

<button type="button" class="btn btn-primary" {disabled} onclick={() => feedback.copy(text)}>
  {#if feedback.status === "copied"}
    <CheckIcon class="size-4" />
  {:else}
    <CopyIcon class="size-4" />
  {/if}
  <span aria-live="polite">{feedback.label("Copy")}</span>
</button>
