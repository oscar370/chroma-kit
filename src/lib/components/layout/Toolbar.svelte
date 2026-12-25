<script lang="ts">
  import ExportDialog from "#lib/components/template/ExportDialog.svelte";
  import ThemeToggle from "#lib/components/ui/ThemeToggle.svelte";
  import { getThemeState } from "#lib/theme/state.svelte";
  import GitHubIcon from "../ui/GitHubIcon.svelte";

  const themeState = getThemeState();
</script>

<div class="pointer-events-none fixed bottom-4 z-10 flex w-full items-center justify-center">
  <div class="pointer-events-auto flex items-center gap-2 rounded-box bg-base-300 p-2 shadow-lg">
    <div class="tooltip" data-tip="Dark mode">
      <ThemeToggle />
    </div>

    <ExportDialog {themeState} />

    <div class="tooltip" data-tip="Repository">
      <a
        class="btn btn-circle btn-ghost p-1"
        href="https://github.com/oscar370/chroma-kit"
        target="_blank"
        rel="noopener noreferrer"
      >
        <GitHubIcon />
      </a>
    </div>
  </div>
</div>
