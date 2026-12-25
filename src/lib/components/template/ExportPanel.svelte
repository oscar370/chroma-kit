<script lang="ts">
  import { COLOR_FORMATS } from "#lib/color/format";
  import ConfirmDialog from "#lib/components/ui/ConfirmDialog.svelte";
  import CopyButton from "#lib/components/ui/CopyButton.svelte";
  import { TemplateState } from "#lib/template/state.svelte";
  import type { ThemeState } from "#lib/theme/state.svelte";
  import { CopyPlusIcon, RotateCcwIcon, TrashIcon } from "@lucide/svelte";
  import { untrack } from "svelte";
  import CodeEditor from "./CodeEditor.svelte";
  import TemplateList from "./TemplateList.svelte";

  type Props = {
    themeState: ThemeState;
  };

  const VIEWS = [
    { value: "template", label: "Template" },
    { value: "result", label: "Result" },
  ] as const;

  const uid = $props.id();

  let { themeState }: Props = $props();

  const templates = new TemplateState(untrack(() => themeState));
  templates.load();

  let view = $state<(typeof VIEWS)[number]["value"]>("template");

  let selected = $derived(templates.selected);
  let result = $derived(templates.result);
  let isCustom = $derived(templates.custom.some(({ id }) => id === selected.id));

  function handleRename(event: Event & { currentTarget: HTMLInputElement }): void {
    templates.rename(selected.id, event.currentTarget.value);
    event.currentTarget.value = selected.name;
  }
</script>

<div
  class="grid min-h-0 grow grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,12rem)_minmax(0,1fr)] gap-4 md:grid-cols-[13rem_minmax(0,1fr)] md:grid-rows-1"
>
  <TemplateList {templates} />

  <section class="flex min-h-0 flex-col gap-3" aria-label={selected.name}>
    <div class="flex flex-wrap items-center gap-2">
      <div class="tabs-box tabs tabs-sm" role="radiogroup" aria-label="View">
        {#each VIEWS as { value, label } (value)}
          <input
            type="radio"
            name="{uid}-view"
            class="tab"
            aria-label={label}
            {value}
            bind:group={view}
          />
        {/each}
      </div>

      {#if isCustom}
        <input
          type="text"
          class="input w-44 input-sm"
          aria-label="Template name"
          value={selected.name}
          onchange={handleRename}
        />
      {/if}

      <select
        class="select ml-auto w-24 select-sm"
        aria-label="Color format"
        bind:value={templates.format}
      >
        {#each COLOR_FORMATS as format (format)}
          <option value={format}>{format.toUpperCase()}</option>
        {/each}
      </select>
    </div>

    {#if view === "template"}
      {#key selected.id}
        <CodeEditor
          ariaLabel="Template"
          language={selected.language}
          theme={themeState.theme}
          value={templates.template}
          error={result.ok ? undefined : result}
          describedBy="{uid}-error"
          onchange={(value: string) => templates.edit(value)}
        />
      {/key}
    {:else}
      <CodeEditor
        ariaLabel="Result"
        language={selected.language}
        readonly
        value={result.ok ? result.output : ""}
      />
    {/if}

    <div id="{uid}-error" role="status">
      {#if !result.ok}
        <p class="alert alert-soft alert-error">
          {#if result.line}Line {result.line}:{/if}
          {result.message}
        </p>
      {/if}
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn btn-ghost btn-sm" onclick={() => templates.duplicate()}>
        <CopyPlusIcon class="size-4" /> Duplicate
      </button>
      {#if isCustom}
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          command="show-modal"
          commandfor="{uid}-delete"
        >
          <TrashIcon class="size-4" /> Delete
        </button>
      {:else}
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          disabled={!templates.isModified(selected.id)}
          onclick={() => templates.reset()}
        >
          <RotateCcwIcon class="size-4" /> Reset
        </button>
      {/if}
      <div class="ml-auto">
        <CopyButton text={result.ok ? result.output : ""} disabled={!result.ok} />
      </div>
    </div>
  </section>
</div>

<ConfirmDialog
  id="{uid}-delete"
  title="Delete template?"
  message={`"${selected.name}" will be deleted. This cannot be undone.`}
  confirmLabel="Delete"
  onconfirm={() => templates.remove(selected.id)}
/>
