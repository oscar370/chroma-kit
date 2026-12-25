<script lang="ts">
  import Spinner from "#lib/components/ui/Spinner.svelte";

  type Props = {
    busy?: boolean;
  };

  let { busy = false }: Props = $props();

  let modal: HTMLDialogElement;
</script>

<section class="grid rounded-box border border-base-300" aria-label="Preview" aria-busy={busy}>
  <!-- The overlay stacks on the same grid cell so the preview is never rebuilt. -->
  <div class="col-start-1 row-start-1 items-center justify-center p-6">
    <!-- From DaisyUI Playground -->
    <!-- buttons -->
    <div class="p-4">
      <button class="btn btn-primary">primary</button>
      <button class="btn btn-secondary">secondary</button>
      <button class="btn btn-accent">accent</button>
    </div>

    <!-- tab -->
    <div class="tabs-lift tabs p-4">
      <button class="tab">Tab 1</button>
      <button class="tab-active tab">Tab 2</button>
      <button class="tab">Tab 3</button>
    </div>

    <!-- toggle, checkbox, radio -->
    <div class="p-4">
      <input type="checkbox" class="toggle" />
      <input type="checkbox" class="toggle toggle-primary" />
      <input type="checkbox" class="toggle toggle-secondary" />
      <input type="checkbox" class="toggle toggle-accent" />
      <br />
      <input type="checkbox" class="checkbox" />
      <input type="checkbox" class="checkbox checkbox-primary" />
      <input type="checkbox" class="checkbox checkbox-secondary" />
      <input type="checkbox" class="checkbox checkbox-accent" />
      <br />
      <input type="radio" name="radio" class="radio" />
      <input type="radio" name="radio" class="radio radio-primary" />
      <input type="radio" name="radio" class="radio radio-secondary" />
      <input type="radio" name="radio" class="radio radio-accent" />
    </div>

    <!-- card -->
    <div class="card m-4 w-80 shadow-sm">
      <figure>
        <img src="https://img.daisyui.com/images/blog/daisyui-5.webp" alt="daisyUI 5 cover" />
      </figure>
      <div class="card-body">
        <h2 class="card-title">DaisyUI 5.0</h2>
        <p>
          Rerum reiciendis beatae tenetur excepturi aut pariatur est eos. Sit sit necessitatibus.
        </p>
      </div>
    </div>

    <!-- dropdown -->
    <details class="dropdown m-4">
      <summary class="btn m-1">open/close dropdown</summary>
      <ul class="dropdown-content menu z-2 w-52 rounded-box bg-base-200 p-2">
        <li><a href="#item-1">Item 1</a></li>
        <li><a href="#item-2">Item 2</a></li>
      </ul>
    </details>

    <button class="btn" onclick={() => modal.showModal()}>open modal</button>
    <dialog bind:this={modal} class="modal">
      <form method="dialog" class="modal-box">
        <p class="py-4">Press ESC key or click the button below to close</p>
        <div class="modal-action">
          <button class="btn">Close</button>
        </div>
      </form>
    </dialog>

    <!-- steps -->
    <ul class="steps my-4 w-full">
      <li class="step step-primary">Register</li>
      <li class="step step-primary">Choose plan</li>
      <li class="step">Purchase</li>
      <li class="step">Receive Product</li>
    </ul>

    <!-- chat bubble -->
    <div class="chat-start m-4 chat">
      <div class="avatar chat-image">
        <div class="w-10 rounded-full">
          <img
            src="https://img.daisyui.com/images/profile/people/pouya-saadeghi.webp"
            alt="Pouya Saadeghi"
          />
        </div>
      </div>
      <div class="chat-bubble">
        see all components <a class="link" target="_blank" href="https://daisyui.com/components">
          Here
        </a>
      </div>
    </div>
  </div>
  {#if busy}
    <div
      class="col-start-1 row-start-1 flex items-center justify-center rounded-box bg-base-100/70"
    >
      <Spinner ariaLabel="Generating theme" />
    </div>
  {/if}
</section>
