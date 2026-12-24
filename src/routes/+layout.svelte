<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import Toolbar from "#lib/components/layouts/Toolbar.svelte";
  import { parseConfig, serializeConfig } from "#lib/theme/config";
  import { toDaisyCss } from "#lib/theme/daisy";
  import { setThemeState, ThemeState } from "#lib/theme/state.svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  const URL_SYNC_DELAY = 300;

  let { children }: LayoutProps = $props();

  const themeState = setThemeState(new ThemeState(parseConfig(page.url.searchParams)));

  let themeCss = $derived(toDaisyCss(themeState.theme));
  let search = $derived(`?${serializeConfig(themeState.config).toString()}`);

  // Debounced because pickers emit many changes per second and browsers
  // rate-limit `history.replaceState`.
  $effect(() => {
    // Read synchronously so the effect tracks it.
    const next = search;
    const timer = setTimeout(() => {
      if (next === location.search) return;
      // Only the query changes, so there is no route to pass through `resolve()`.
      // eslint-disable-next-line svelte/no-navigation-without-resolve
      void goto(next, { replace: true, shallow: true, state: page.state });
    }, URL_SYNC_DELAY);

    return () => clearTimeout(timer);
  });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <svelte:element this={"style"}>{themeCss}</svelte:element>
</svelte:head>

<Toolbar />
{@render children()}
