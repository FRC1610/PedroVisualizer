/**
 * Moves the element to the end of <body>. A fixed-position menu inside a
 * panel with a backdrop blur is placed and clipped by that panel instead of
 * the window; out here it isn't.
 */
export function portal(node: HTMLElement) {
  document.body.appendChild(node);
  return {
    destroy() {
      node.remove();
    },
  };
}
