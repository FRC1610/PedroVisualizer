import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Takes the screenshots for docs/how-to-build-paths.md, in the order the
 * guide uses them. Each step builds on the last, like someone following it.
 */

const IMAGES = "docs/images";

const shot = (target: Page | Locator, name: string) =>
  target.screenshot({ path: `${IMAGES}/${name}.png`, animations: "disabled" });

/**
 * A region of the page around several elements, with a margin. With `across`,
 * the region spans that element's full width.
 */
async function shotAround(
  page: Page,
  targets: Locator[],
  name: string,
  across?: Locator,
) {
  const boxes = await Promise.all(
    [...targets, ...(across ? [across] : [])].map((t) => t.boundingBox()),
  );
  let valid = boxes.filter((box) => box !== null);
  if (across) {
    const wide = valid.pop()!;
    valid = valid.map((box) => ({ ...box, x: wide.x, width: wide.width }));
  }
  const margin = 8;
  const x = Math.max(0, Math.min(...valid.map((b) => b.x)) - margin);
  const y = Math.max(0, Math.min(...valid.map((b) => b.y)) - margin);
  const right = Math.max(...valid.map((b) => b.x + b.width)) + margin;
  const bottom = Math.max(...valid.map((b) => b.y + b.height)) + margin;
  await page.screenshot({
    path: `${IMAGES}/${name}.png`,
    clip: { x, y, width: right - x, height: bottom - y },
    animations: "disabled",
  });
}

async function pointCenter(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test("how to build paths", async ({ page }) => {
  const field = page.getByRole("application");
  const inspector = page.getByRole("complementary", { name: "Inspector" });
  const layers = page.getByRole("complementary", { name: "Layers" });

  await page.goto("/");
  await page.getByRole("button", { name: "I Understand" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#point-1-0")).toBeVisible();
  // Let the field image finish loading.
  await page.waitForTimeout(500);

  // 1. The screen.
  await shot(page, "01-screen");

  // 2. The start pose: click an empty part of the field.
  const fieldBox = (await field.boundingBox())!;
  await page.mouse.click(fieldBox.x + 30, fieldBox.y + 30);
  await expect(inspector.getByText("Start", { exact: true })).toBeVisible();
  await shotAround(
    page,
    [
      inspector.getByRole("heading").first(),
      inspector.getByText("Motion", { exact: true }),
    ],
    "02-start",
    inspector,
  );

  // Import tuning results, from team 27248's Constants.java.
  await inspector.getByText("Motion", { exact: true }).click();
  await inspector
    .getByRole("button", { name: "Import tuning results…" })
    .click();
  const tuning = page.getByRole("dialog");
  await tuning
    .getByLabel("Tuning output")
    .fill(readFileSync("test/fixtures/foresight-constants.java.txt", "utf8"));
  await expect(tuning.getByText("Max decel")).toBeVisible();
  // Let the dialog finish opening before measuring it.
  await page.waitForTimeout(400);
  await shotAround(page, [tuning.locator("> *").first()], "02b-tuning");
  await tuning.getByRole("button", { name: "Cancel" }).click();
  await inspector.getByText("Motion", { exact: true }).click();

  // 3. Add a path; it starts where the last one ends.
  await page.getByRole("button", { name: "Add path (W)" }).click();
  await expect(page.locator("#point-2-0")).toBeVisible();
  await inspector.getByLabel("End X", { exact: true }).fill("90");
  await inspector.getByLabel("End Y", { exact: true }).fill("40");
  await inspector.getByLabel("End Y", { exact: true }).press("Tab");
  await shot(page, "03-add-path");

  // 4. Shift-drag lines the point up with the one before it.
  const end = await pointCenter(page, "#point-2-0");
  await page.mouse.move(end.x, end.y);
  await page.mouse.down();
  await page.keyboard.down("Shift");
  for (let step = 1; step <= 8; step++) {
    await page.mouse.move(end.x + step * 6, end.y + step * 3);
  }
  await shotAround(page, [field], "04-shift-drag");
  await page.mouse.up();
  await page.keyboard.up("Shift");

  // 5. Curve it with a control point.
  await inspector.getByRole("button", { name: /Control point/ }).click();
  await page.waitForTimeout(200);
  await shotAround(page, [field], "05-control-point");

  // 6. Heading.
  await shotAround(
    page,
    [
      inspector.getByRole("heading").first(),
      inspector.locator("label", { hasText: "Reverse" }),
    ],
    "06-heading",
  );

  // 7. Save the end point as a location.
  await inspector
    .getByRole("button", { name: "Save this location for reuse" })
    .click();
  const prompt = page.getByRole("dialog");
  await prompt.getByRole("textbox").fill("Launch spot");
  await shot(prompt, "07-save-location");
  await prompt.getByRole("button", { name: "Save" }).click();
  await expect(prompt).toHaveCount(0);
  const toast = page.getByText('Saved "Launch spot"');

  await page.getByRole("button", { name: "Saved location options" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await shotAround(page, [layers, menu], "08-location-menu");
  await page.keyboard.press("Escape");

  // 8. Obstacles and collisions: drive a path into an obstacle.
  await layers.getByRole("button", { name: "Turn obstacles on" }).click();
  await page.getByRole("button", { name: "Add path (W)" }).click();
  await inspector.getByLabel("End X", { exact: true }).fill("90");
  await inspector.getByLabel("End Y", { exact: true }).fill("100");
  await inspector.getByLabel("End Y", { exact: true }).press("Tab");
  // Wait out the "Saved" toast, so it isn't in the picture.
  await expect(toast).toHaveCount(0, { timeout: 15000 });
  await shot(page, "09-collision");
  await shotAround(
    page,
    [
      inspector.getByText("Wait after the path"),
      inspector.locator("label", { hasText: "Check for collisions" }),
    ],
    "10-check-collisions",
  );

  // 9. Grid and coordinates.
  await page.getByRole("button", { name: "Grid (G)" }).click();
  await page
    .getByRole("button", { name: 'Grid: 1" (G for the next size)' })
    .click();
  await page
    .getByRole("button", { name: 'Grid: 3" (G for the next size)' })
    .click();
  await page
    .getByRole("button", { name: 'Grid: 6" (G for the next size)' })
    .click();
  await page.getByRole("button", { name: "Show coordinates" }).click();
  await page.waitForTimeout(200);
  await shotAround(
    page,
    [field, page.getByRole("toolbar", { name: "Field view" })],
    "11-grid",
  );

  // 10. Play it back.
  await page.keyboard.press("Home");
  await page.getByRole("button", { name: "Play (Space)" }).click();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Pause (Space)" }).click();
  await shot(page.getByRole("main"), "12-playback");

  // 11. Save, import and export.
  await page.getByRole("button", { name: "File" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shotAround(
    page,
    [page.getByRole("button", { name: "File" }), page.getByRole("menu")],
    "13-file-menu",
  );
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Export" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shotAround(
    page,
    [page.getByRole("button", { name: "Export" }), page.getByRole("menu")],
    "14-export",
  );
});
