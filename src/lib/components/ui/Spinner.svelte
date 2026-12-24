<script lang="ts">
  type Props = {
    ariaLabel?: string;
  };

  let { ariaLabel = "Loading" }: Props = $props();
</script>

<span class="loading loading-lg loading-spinner" role="status" aria-label={ariaLabel}></span>
