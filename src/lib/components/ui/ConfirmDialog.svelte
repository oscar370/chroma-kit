<script lang="ts">
  type Props = {
    /** Open it with `<button command="show-modal" commandfor={id}>`. */
    id: string;
    title: string;
    message: string;
    confirmLabel: string;
    onconfirm: () => void;
  };

  let { id, title, message, confirmLabel, onconfirm }: Props = $props();
</script>

<dialog
  {id}
  class="modal"
  role="alertdialog"
  aria-labelledby="{id}-title"
  aria-describedby="{id}-message"
>
  <div class="modal-box">
    <h3 id="{id}-title" class="text-lg font-bold">{title}</h3>
    <p id="{id}-message" class="py-4">{message}</p>
    <form method="dialog" class="modal-action">
      <button class="btn">Cancel</button>
      <button class="btn btn-error" onclick={onconfirm}>{confirmLabel}</button>
    </form>
  </div>
</dialog>
