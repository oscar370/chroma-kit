<script lang="ts">
  import { MoonIcon, SunIcon } from "@lucide/svelte";
</script>

<label
  class="btn swap btn-circle swap-rotate btn-ghost has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
>
  <input type="checkbox" value="dark" class="theme-controller" aria-label="Dark mode" />
  <SunIcon class="swap-off size-6 fill-current" />

  <MoonIcon class="swap-on size-6 fill-current" />
</label>
