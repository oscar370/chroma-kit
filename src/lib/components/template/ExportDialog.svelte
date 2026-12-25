<script lang="ts">
  import Spinner from "#lib/components/ui/Spinner.svelte";
  import type { ThemeState } from "#lib/theme/state.svelte";
  import { CodeXmlIcon, XIcon } from "@lucide/svelte";

  type Props = {
    themeState: ThemeState;
  };

  const uid = $props.id();
  const loadPanel = () => import("./ExportPanel.svelte");

  let { themeState }: Props = $props();

  let dialog: HTMLDialogElement;
  let panel = $state.raw<ReturnType<typeof loadPanel>>();

  function open(): void {
    panel ??= loadPanel();
    dialog.showModal();
  }
</script>

<div class="tooltip" data-tip="Export theme">
  <button type="button" class="btn btn-circle btn-ghost" aria-label="Export theme" onclick={open}>
    <CodeXmlIcon class="size-6" />
  </button>
</div>

<dialog bind:this={dialog} class="modal" aria-labelledby="{uid}-title">
  <div class="modal-box flex h-[85dvh] w-11/12 max-w-5xl flex-col gap-4">
    <div class="flex items-center justify-between">
      <h2 id="{uid}-title" class="text-lg font-bold">Export theme</h2>
      <form method="dialog">
        <button class="btn btn-circle btn-ghost btn-sm" aria-label="Close">
          <XIcon class="size-5" />
        </button>
      </form>
    </div>

    {#await panel}
      <div class="grid grow place-items-center"><Spinner /></div>
    {:then module}
      {#if module}
        <module.default {themeState} />
      {/if}
    {:catch}
      <div role="alert" class="alert alert-soft alert-error">
        <span>The export panel could not be loaded.</span>
        <button type="button" class="btn btn-sm" onclick={() => (panel = loadPanel())}>
          Retry
        </button>
      </div>
    {/await}
  </div>
  <form method="dialog" class="modal-backdrop">
    <button tabindex="-1" aria-hidden="true">close</button>
  </form>
</dialog>
