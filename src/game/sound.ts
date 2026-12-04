// Original two-note UI cues, synthesised only after the visitor enables audio.
export class Sound {
  private audio?: AudioContext;
  enabled = false;
  constructor(private button: HTMLButtonElement) {
    button.addEventListener("click", async () => {
      if (!this.enabled) {
        try {
          this.audio ??= new AudioContext();
          await this.audio.resume();
        } catch {
          this.button.textContent = "Sound unavailable";
          this.button.disabled = true;
          return;
        }
      }
      this.enabled = !this.enabled;
      this.button.setAttribute("aria-pressed", String(this.enabled));
      this.button.textContent = this.enabled ? "Sound on" : "Sound off";
      this.play("select");
    });
  }
  play(cue: "select" | "door" | "pin") {
    const ctx = this.audio;
    if (!this.enabled || !ctx || ctx.state !== "running") return;
    const pairs = { select: [480, 640], door: [320, 440], pin: [560, 840] };
    pairs[cue].forEach((hz, i) => {
      const at = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.06, at + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.065);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.07);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    });
  }
}
