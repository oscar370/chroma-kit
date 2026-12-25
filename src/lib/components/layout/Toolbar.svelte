<script lang="ts">
  import ExportDialog from "#lib/components/template/ExportDialog.svelte";
  import ThemeToggle from "#lib/components/ui/ThemeToggle.svelte";
  import { getThemeState } from "#lib/theme/state.svelte";

  const themeState = getThemeState();
</script>

<div class="fixed bottom-4 z-10 flex w-full items-center justify-center">
  <div class="flex items-center gap-2 rounded-box bg-base-200 p-2 shadow-lg">
    <ThemeToggle />
    <ExportDialog {themeState} />
  </div>
</div>
