import { tick } from "svelte";
import { writable } from "svelte/store";
import { FIELD_SCHEME_IMAGES, type ColorScheme } from "../config/defaults";
import { exportElementAsPng } from "../utils/exportImage";

/**
 * The field image variant to draw instead of the app's theme. Set only while
 * an image export captures the field; null otherwise.
 */
export const fieldSchemeOverride = writable<ColorScheme | null>(null);

/** Whether this field map has separate light and dark images. */
export const hasSchemeVariants = (fieldMap: string | undefined) =>
  Boolean(fieldMap && FIELD_SCHEME_IMAGES[fieldMap]);

/** Waits until every image inside `element` has loaded its current source. */
async function imagesLoaded(element: HTMLElement) {
  const images = [...element.querySelectorAll("img")];
  await Promise.all(images.map((image) => image.decode().catch(() => {})));
}

/**
 * The field as a PNG, drawn with the `scheme` field image when given. The
 * field shows that variant only while it is captured.
 */
export async function captureField(
  element: HTMLElement,
  scheme: ColorScheme | null,
): Promise<Blob> {
  fieldSchemeOverride.set(scheme);
  try {
    await tick();
    await imagesLoaded(element);
    return await exportElementAsPng(element, { scale: 2 });
  } finally {
    fieldSchemeOverride.set(null);
  }
}
