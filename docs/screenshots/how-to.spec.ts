import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Takes the screenshots for docs/how-to-build-paths.md, in the order the
 * guide uses them. Each step builds on the last, like someone following it.
 */

const IMAGES = "docs/images";
/** Team 27248's primary auto, for the screenshots of a finished route. */
const PRIMARY = "docs/screenshots/Primary-Auto-Path.pp.json";
/** Team 27248's secondary auto, shown with the primary as overlays. */
const SECONDARY = "docs/screenshots/Secondary-Auto-Path.pp.json";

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

/** Open a project file with File > Open from computer…. */
async function openProject(page: Page, path: string) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "File" }).click();
  await page.getByRole("menuitem", { name: /Open from computer/ }).click();
  await (await chooser).setFiles(path);
  await expect(
    page.getByText("Primary Start to Flower 1 Staging", { exact: true }),
  ).toBeVisible();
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
  // Close the first-run window and the Introduction a new browser shows.
  await page.getByRole("button", { name: "I Understand" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#point-1-0")).toBeVisible();
  // Let the field image finish loading.
  await page.waitForTimeout(500);

  // 1. The screen, with a finished route open.
  await openProject(page, PRIMARY);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  await shot(page, "01-screen");

  // The link preview image (og:image in index.html): the same route at 1200×630.
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "public/og-image.png",
    animations: "disabled",
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);

  // The Help menu, beside Settings.
  await page.getByRole("button", { name: "Help" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shotAround(
    page,
    [
      page.getByRole("button", { name: "Help" }),
      page.getByRole("button", { name: "Settings" }),
      page.getByRole("menu"),
    ],
    "01b-help-menu",
  );
  await page.keyboard.press("Escape");

  // The steps build a route from a new project.
  await page.getByRole("button", { name: "File" }).click();
  await page.getByRole("menuitem", { name: /New project/ }).click();
  const discard = page.getByRole("button", { name: "Discard changes" });
  if (await discard.isVisible().catch(() => false)) await discard.click();
  await expect(page.locator("#point-1-0")).toBeVisible();
  await expect(page.locator("#point-2-0")).toHaveCount(0);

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
  // Up the left side from the default path's end, clear of the HIVE.
  await inspector.getByLabel("End X", { exact: true }).fill("34.75");
  await inspector.getByLabel("End Y", { exact: true }).fill("118.75");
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

  // 5. Curves are shown later, on the finished route.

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

  // 4 and 8. Curves and collisions, on the finished route. Straight, the
  // path from Flower 1 Staging to Flower 2 runs into the Blue HIVE; its
  // control point bends it around.
  await openProject(page, PRIMARY);
  const obstaclesOn = layers.getByRole("button", {
    name: "Turn obstacles on",
  });
  if (await obstaclesOn.isVisible().catch(() => false))
    await obstaclesOn.click();
  await layers
    .getByText("Primary Flower 1 Staging to Flower 2", { exact: true })
    .click();
  await inspector.getByRole("button", { name: "Delete control point" }).click();
  // Wait out the "Saved" toast, so it isn't in the picture.
  await expect(toast).toHaveCount(0, { timeout: 15000 });
  await page.waitForTimeout(200);
  await shotAround(page, [field], "05-straight");
  await shot(page, "09-collision");
  await shotAround(
    page,
    [
      inspector.getByText("Wait after the path"),
      inspector.locator("label", { hasText: "Check for collisions" }),
    ],
    "10-check-collisions",
  );

  await inspector.getByRole("button", { name: /Control point/ }).click();
  await inspector.getByLabel("CP1 X", { exact: true }).fill("124.35");
  await inspector.getByLabel("CP1 Y", { exact: true }).fill("72.35");
  await inspector.getByLabel("CP1 Y", { exact: true }).press("Tab");
  await page.waitForTimeout(200);
  await shotAround(page, [field], "05-control-point");

  // Back to the route as the team drives it.
  await openProject(page, PRIMARY);
  await page.keyboard.press("Escape");

  // An animation of the whole route, made with Export > Export animation as GIF.
  // The GIF's size follows the field's, so a shorter window keeps the file small.
  await page.setViewportSize({ width: 1440, height: 640 });
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Export" }).click();
  const download = page.waitForEvent("download", { timeout: 120_000 });
  await page.getByRole("menuitem", { name: /Export animation as GIF/ }).click();
  await (await download).saveAs(`${IMAGES}/primary-auto.gif`);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);

  // 9. Grid and coordinates: both on from the start, at 6".
  await expect(
    page.getByRole("button", { name: 'Grid: 6" (G for the next size)' }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Hide coordinates" }),
  ).toBeVisible();
  await page.waitForTimeout(200);
  await shotAround(
    page,
    [field, page.getByRole("toolbar", { name: "Field view" })],
    "11-grid",
  );

  // End point coordinates, hovering one saved from its label.
  await page
    .getByRole("button", { name: "Show end point coordinates" })
    .click();
  const saved = page.getByRole("group", { name: "End point (118, 94.75)" });
  await saved.hover();
  await saved.getByRole("button", { name: "Save location" }).click();
  const naming = page.getByRole("dialog");
  await naming.getByRole("textbox").fill("Flower 1 Staging");
  await naming.getByRole("button", { name: "Save" }).click();
  await expect(naming).toHaveCount(0);
  await expect(page.getByText(/^Saved "/)).toHaveCount(0, { timeout: 10_000 });
  await saved.hover();
  await page.waitForTimeout(200);
  await shotAround(
    page,
    [field, page.getByRole("toolbar", { name: "Field view" })],
    "07b-end-points",
  );
  await page
    .getByRole("button", { name: "Hide end point coordinates" })
    .click();
  await page.keyboard.press("ControlOrMeta+z");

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

  // Export field as image: pick a light or dark background.
  await page.getByRole("menuitem", { name: /Export field as image/ }).click();
  const imageDialog = page.getByRole("dialog");
  await imageDialog.getByText("Light", { exact: true }).click();
  await page.waitForTimeout(400);
  await shotAround(
    page,
    [imageDialog.locator("> *").first()],
    "15-export-image",
  );
  await imageDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(imageDialog).toHaveCount(0);

  // Escape closes it too.
  await page.getByRole("button", { name: "Export" }).click();
  await page.getByRole("menuitem", { name: /Export field as image/ }).click();
  await expect(imageDialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(imageDialog).toHaveCount(0);

  // Overlays: the primary and secondary autos together. Turned on
  // secondary first, then the primary is dragged up to 1.
  await page.evaluate(
    (files) => {
      const now = Date.now();
      localStorage.setItem(
        "pp_files",
        JSON.stringify(
          Object.fromEntries(
            Object.entries(files).map(([name, content]) => [
              name,
              { content, modified: now },
            ]),
          ),
        ),
      );
    },
    {
      "Primary-Auto-Path.pp.json": readFileSync(PRIMARY, "utf8"),
      "Secondary-Auto-Path.pp.json": readFileSync(SECONDARY, "utf8"),
    },
  );
  await page.reload();
  await expect(page.locator("#point-1-0")).toBeVisible();
  // Close the other sections so the overlay list has room.
  const sectionHeader = (title: string) =>
    layers.locator("button[aria-expanded]", { hasText: title }).first();
  for (const section of ["Paths", "Obstacles", "Saved locations"]) {
    const header = sectionHeader(section);
    if ((await header.getAttribute("aria-expanded")) === "true")
      await header.click();
  }
  await sectionHeader("Overlays").click();
  for (const name of [
    "Secondary-Auto-Path.pp.json",
    "Primary-Auto-Path.pp.json",
  ]) {
    await layers.getByText(name, { exact: true }).click();
  }
  const overlayRows = layers.getByRole("listitem");
  await expect(overlayRows).toHaveCount(2);
  await overlayRows.nth(1).dragTo(overlayRows.nth(0), {
    targetPosition: { x: 40, y: 2 },
  });
  await expect(overlayRows.nth(0)).toContainText("Primary-Auto-Path");
  await expect(overlayRows.nth(1)).toContainText("Secondary-Auto-Path");
  await expect(page.getByAltText("Robot 2")).toBeVisible();
  await page.waitForTimeout(500);
  await shotAround(
    page,
    [overlayRows.nth(0), overlayRows.nth(1), field],
    "16-overlays",
  );
});
