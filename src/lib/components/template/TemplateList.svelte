<script lang="ts">
  import ConfirmDialog from "#lib/components/ui/ConfirmDialog.svelte";
  import { PRESETS } from "#lib/template/registry";
  import type { TemplateState } from "#lib/template/state.svelte";
  import type { Preset } from "#lib/template/types";
  import { PlusIcon, RotateCcwIcon } from "@lucide/svelte";

  type Props = {
    templates: TemplateState;
  };

  const uid = $props.id();

  let { templates }: Props = $props();
</script>

{#snippet item({ id, name }: Preset)}
  <li>
    <button
      type="button"
      class={{ "menu-active": id === templates.selected.id }}
      aria-current={id === templates.selected.id}
      onclick={() => templates.select(id)}
    >
      <span class="grow truncate">{name}</span>
      {#if templates.isModified(id)}
        <span class="status status-warning" role="img" aria-label="Modified"></span>
      {/if}
    </button>
  </li>
{/snippet}

<nav class="flex min-h-0 flex-col gap-2" aria-label="Templates">
  <ul class="menu min-h-0 w-full grow flex-nowrap overflow-y-auto p-0">
    <li class="menu-title">Presets</li>
    {#each PRESETS as preset (preset.id)}
      {@render item(preset)}
    {/each}
    {#if templates.custom.length > 0}
      <li class="menu-title">My templates</li>
      {#each templates.custom as custom (custom.id)}
        {@render item(custom)}
      {/each}
    {/if}
  </ul>

  <div class="flex gap-2 md:flex-col">
    <button type="button" class="btn btn-sm" onclick={() => templates.create()}>
      <PlusIcon class="size-4" /> New template
    </button>
    <button
      type="button"
      class="btn btn-ghost btn-sm"
      disabled={!templates.hasDrafts}
      command="show-modal"
      commandfor="{uid}-reset"
    >
      <RotateCcwIcon class="size-4" /> Reset presets
    </button>
  </div>
</nav>

<ConfirmDialog
  id="{uid}-reset"
  title="Reset presets?"
  message="Every preset goes back to its original text. Your own templates are kept."
  confirmLabel="Reset"
  onconfirm={() => templates.resetPresets()}
/>
