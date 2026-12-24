<script lang="ts">
  import { onDestroy } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";

  type Props = {
    defaultSrc: string;
    alt?: string;
    id?: string;
    onchange?: HTMLInputAttributes["onchange"];
  };

  const uid = $props.id();

  let { defaultSrc, alt = "Selected image", id = `${uid}-input`, onchange }: Props = $props();

  let input: HTMLInputElement;
  let objectUrl: string | undefined;

  let src = $derived(defaultSrc);

  onDestroy(() => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  });

  function handleChange(event: Event & { currentTarget: EventTarget & HTMLInputElement }): void {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    src = objectUrl;

    onchange?.(event);
  }
</script>

<div class="flex flex-col items-center gap-3">
  <img {src} {alt} class="max-w-120 rounded-box" />
  <input bind:this={input} {id} type="file" accept="image/*" hidden onchange={handleChange} />
  <button type="button" class="btn" onclick={() => input.click()}>Change image</button>
</div>
