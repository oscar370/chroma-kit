<script lang="ts">
  import Spinner from "#lib/components/ui/Spinner.svelte";

  type Props = {
    busy?: boolean;
  };

  const uid = $props.id();

  let { busy = false }: Props = $props();

  let modal: HTMLDialogElement;
</script>

<section
  class="@container flex flex-col gap-4 rounded-box border border-base-300 p-4"
  aria-labelledby="{uid}-title"
  aria-busy={busy}
>
  <h2 id="{uid}-title" class="text-xl font-bold">Preview with daisyUI</h2>

  <div class="grid">
    <!-- The overlay stacks on the same grid cell so the preview is never rebuilt. -->
    <div class="col-start-1 row-start-1 grid grid-cols-[minmax(0,1fr)] gap-6 @2xl:grid-cols-2">
      <!-- From DaisyUI Playground -->
      <div class="flex flex-col items-start gap-6">
        <!-- buttons -->
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-primary">primary</button>
          <button class="btn btn-secondary">secondary</button>
          <button class="btn btn-accent">accent</button>
        </div>

        <!-- tab -->
        <div class="tabs-lift tabs">
          <button class="tab">Tab 1</button>
          <button class="tab-active tab">Tab 2</button>
          <button class="tab">Tab 3</button>
        </div>

        <!-- toggle, checkbox, radio -->
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <input type="checkbox" class="toggle" />
            <input type="checkbox" class="toggle toggle-primary" />
            <input type="checkbox" class="toggle toggle-secondary" />
            <input type="checkbox" class="toggle toggle-accent" />
          </div>
          <div class="flex gap-2">
            <input type="checkbox" class="checkbox" />
            <input type="checkbox" class="checkbox checkbox-primary" />
            <input type="checkbox" class="checkbox checkbox-secondary" />
            <input type="checkbox" class="checkbox checkbox-accent" />
          </div>
          <div class="flex gap-2">
            <input type="radio" name="radio" class="radio" />
            <input type="radio" name="radio" class="radio radio-primary" />
            <input type="radio" name="radio" class="radio radio-secondary" />
            <input type="radio" name="radio" class="radio radio-accent" />
          </div>
        </div>

        <!-- dropdown, modal -->
        <div class="flex flex-wrap gap-2">
          <details class="dropdown">
            <summary class="btn">open/close dropdown</summary>
            <ul class="dropdown-content menu z-2 mt-1 w-52 rounded-box bg-base-200 p-2">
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
        </div>

        <!-- chat bubble -->
        <div class="chat-start chat">
          <div class="avatar chat-image">
            <div class="w-10 rounded-full">
              <img
                src="https://img.daisyui.com/images/profile/people/pouya-saadeghi.webp"
                alt="Pouya Saadeghi"
                width="108"
                height="108"
              />
            </div>
          </div>
          <div class="chat-bubble">
            <a
              class="link"
              target="_blank"
              rel="noopener noreferrer"
              href="https://daisyui.com/components"
            >
              see all daisyUI components
            </a>
          </div>
        </div>
      </div>

      <!-- card -->
      <div class="card self-start shadow-sm">
        <figure>
          <img
            src="https://img.daisyui.com/images/blog/daisyui-5.webp"
            alt="daisyUI 5 cover"
            width="960"
            height="576"
          />
        </figure>
        <div class="card-body">
          <h3 class="card-title">DaisyUI 5.0</h3>
          <p>
            Rerum reiciendis beatae tenetur excepturi aut pariatur est eos. Sit sit necessitatibus.
          </p>
        </div>
      </div>

      <!-- steps -->
      <ul class="steps steps-vertical @md:steps-horizontal @2xl:col-span-2">
        <li class="step step-primary">Register</li>
        <li class="step step-primary">Choose plan</li>
        <li class="step">Purchase</li>
        <li class="step">Receive Product</li>
      </ul>
    </div>
    {#if busy}
      <div
        class="col-start-1 row-start-1 flex items-center justify-center rounded-box bg-base-100/70"
      >
        <Spinner ariaLabel="Generating theme" />
      </div>
    {/if}
  </div>
</section>
