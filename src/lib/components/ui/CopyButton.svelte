<script lang="ts">
  import { CheckIcon, CopyIcon } from "@lucide/svelte";

  type Props = {
    text: string;
    disabled?: boolean;
  };

  const FEEDBACK_DURATION = 2000;

  let { text, disabled = false }: Props = $props();

  let status = $state<"idle" | "copied" | "failed">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;

  $effect(() => () => clearTimeout(timer));

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      status = "copied";
    } catch {
      status = "failed";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (status = "idle"), FEEDBACK_DURATION);
  }
</script>

<button type="button" class="btn btn-primary" {disabled} onclick={copy}>
  {#if status === "copied"}
    <CheckIcon class="size-4" />
  {:else}
    <CopyIcon class="size-4" />
  {/if}
  <span aria-live="polite">
    {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
  </span>
</button>
