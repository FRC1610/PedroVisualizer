/** Which app-level dialog is open. */
export class Dialogs {
  fileManager = $state(false);
  settings = $state(false);
  palette = $state(false);
  exportCode = $state(false);
  exportImage = $state(false);
  /** The Introduction tour. It doesn't block the app, so it isn't in anyOpen. */
  introduction = $state(false);
  anyOpen = $derived(
    this.fileManager ||
      this.settings ||
      this.palette ||
      this.exportCode ||
      this.exportImage,
  );
}
