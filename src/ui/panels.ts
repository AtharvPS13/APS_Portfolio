export class Panels {
  onBack: () => void = () => this.close();
  private timer = 0;
  private complete: (() => void) | null = null;
  private restore: HTMLElement | null = null;
  readonly dialog = document.querySelector<HTMLDialogElement>("#panel")!;
  readonly body = document.querySelector<HTMLElement>("#panel-body")!;
  readonly title = document.querySelector<HTMLElement>("#panel-title")!;
  constructor(private onClose: () => void) {
    this.dialog
      .querySelectorAll("[data-close]")
      .forEach((b) => b.addEventListener("click", () => this.close()));
    this.dialog.addEventListener("keydown", (event) => {
      const next = this.body.querySelector<HTMLButtonElement>(".dialogue-next");
      if (event.key.toLowerCase() === "e" && next) {
        event.preventDefault();
        if (!event.repeat) next.click();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        if (!event.repeat) this.onBack();
      }
    });
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.onBack();
    });
    this.dialog.addEventListener("close", () => {
      this.cancelText();
      this.onClose();
      this.restore?.focus({ preventScroll: true });
    });
  }
  show(title: string) {
    this.cancelText();
    if (!this.dialog.open) {
      this.restore =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      this.dialog.showModal();
    }
    this.title.textContent = title;
    this.body.replaceChildren();
  }
  cancelText() {
    clearInterval(this.timer);
    this.complete = null;
  }
  close() {
    this.cancelText();
    this.dialog.close();
  }
  say(speaker: string, lines: string[], after?: () => void) {
    let index = 0;
    const display = () => {
      this.show(speaker);
      const line = lines[index];
      const visible = document.createElement("p");
      visible.setAttribute("aria-hidden", "true");
      visible.className = "speech";
      const reader = document.createElement("p");
      reader.className = "sr-only";
      reader.setAttribute("role", "status");
      reader.textContent = line;
      const next = document.createElement("button");
      next.className = "solid dialogue-next";
      next.textContent = "Reveal line";
      this.body.append(visible, reader, next);
      const finish = () => {
        this.cancelText();
        visible.textContent = line;
        next.textContent =
          index + 1 < lines.length ? "Continue" : after ? "Open entry" : "Done";
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
      else {
        let chars = 0;
        this.complete = finish;
        this.timer = window.setInterval(() => {
          chars += 2;
          visible.textContent = line.slice(0, chars);
          if (chars >= line.length) finish();
        }, 26);
      }
      next.addEventListener("click", () => {
        if (this.complete) {
          this.complete();
          return;
        }
        if (++index < lines.length) display();
        else if (after) after();
        else this.close();
      });
      next.focus();
    };
    display();
  }
}
