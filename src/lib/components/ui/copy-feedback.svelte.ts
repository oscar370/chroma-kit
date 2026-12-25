const FEEDBACK_DURATION = 2000;

export class CopyFeedback {
  status = $state<"idle" | "copied" | "failed">("idle");
  #timer: ReturnType<typeof setTimeout> | undefined;

  async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.status = "copied";
    } catch {
      this.status = "failed";
    }
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.status = "idle"), FEEDBACK_DURATION);
  }

  label(idle: string): string {
    if (this.status === "copied") return "Copied";
    if (this.status === "failed") return "Copy failed";
    return idle;
  }
}
