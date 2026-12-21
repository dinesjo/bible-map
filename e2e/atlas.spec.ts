import { test, expect } from "@playwright/test";
declare const axe: typeof import("axe-core");

test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("The reader keeps selection, keyboard navigation and deep links in sync", async ({
  page,
}) => {
  await page.goto("/");
  const title = page.locator("#detailPlaceTitle");
  await expect(title).toHaveText("Jerusalem");
  await expect(page.locator(".maplibregl-canvas")).toBeVisible();
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  const all = page.getByRole("button", { name: "All 955 references" });
  await expect(page.locator(".place-context a")).toHaveCount(3);
  await all.press("Enter");
  const back = page.getByRole("button", { name: "Back to overview" });
  await expect(back).toBeFocused();
  await expect(page).toHaveURL(/tab=references/);
  await page.locator("#referenceSearchInput").fill("Matt 20:18");
  await expect(page.locator("#referenceResults a")).toHaveCount(1);
  await page.locator("#referenceSearchInput").clear();
  await page.locator("#referenceShowMoreButton").click();
  await expect(page.locator("#referenceResults a")).toHaveCount(320);
  await expect(page.locator("#referenceResults a:focus")).toHaveCount(1);
  await back.press("Enter");
  await expect(all).toBeFocused();
  await all.press("Enter");
  await expect(page.locator("#referenceResults a")).toHaveCount(320);
  await expect(back).toBeInViewport();
  await back.press("Enter");
  await page
    .getByRole("button", { name: "About this location" })
    .press("Enter");
  await expect(page.getByText("Coordinate precision")).toBeVisible();
  await page.getByRole("button", { name: "Next visible place" }).click();
  await expect(title).toHaveText("Egypt");
  await expect(title).toBeFocused();
  await expect(page).toHaveURL(/tab=evidence/);
  await page.reload();
  await expect(title).toHaveText("Egypt");
  await expect(page.getByText("Map sources")).toBeVisible();
  await expect(page.locator("#detailCard")).not.toContainText("Mapped point");
  await expect(page.locator("#detailCard")).not.toContainText("Coordinates");
  await expect(page.locator(".place-identity")).not.toContainText("Ain Shams");
});

test("Search, filter, clear and follow a journey", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#detailPlaceTitle")).toBeVisible();
  await page.keyboard.press("/");
  await expect(page.locator("#searchInput")).toBeFocused();
  await page.keyboard.type("Nazareth");
  await page.keyboard.press("Enter");
  await page.locator("#placeList [data-place]").first().click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nazareth");
  await page.locator("#searchClear").click();
  await page.locator("#filterToggle").click();
  await page
    .locator(".filter-stack")
    .getByText("New Testament", { exact: true })
    .click();
  await page.locator("#filterDone").click();
  await expect(page).toHaveURL(/testament=NT/);
  await page.getByText("Reset", { exact: true }).click();
  await page.locator("#routePickerButton").click();
  await page.getByRole("option", { name: /Abraham/ }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Ur");
  await page.getByRole("button", { name: "Next journey stop" }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Haran");
  await page.locator("#journeyGuideToggle").click();
  await expect(page.locator(".journey-stop")).toHaveCount(8);
  await page.locator("#leaveJourney").click();
  await expect(page.locator("#visibleCount")).toHaveText("1,309");
});

test("The phone sheet and list remain usable without a map", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/__fixtures/style.json", (r) => r.abort());
  await page.goto("/");
  await page.locator(".index-entry").first().click();
  await expect(page.getByRole("dialog", { name: "Jerusalem" })).toBeVisible();
  await page.getByRole("button", { name: "All 955 references" }).click();
  await page.locator("#referenceBookSelect").selectOption("Acts");
  await expect(page.locator(".reference-book")).toHaveCount(1);
  await page.getByRole("button", { name: "Close details" }).click();
  await expect(page.locator("#detailCard")).toBeHidden();
  await page.locator("#fallbackPlacesButton").click();
  await page.locator("#placesSearchInput").fill("Nazareth");
  await page.locator("#placeList [data-place]").first().click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nazareth");
  await page.keyboard.press("Escape");
  await expect(page.locator("#detailCard")).toBeHidden();
});

test("Mobile map controls, sorting and back navigation work together", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await page
    .locator("#mapViewSwitcher")
    .getByText("Relief", { exact: true })
    .click();
  await expect(page.locator("input[value=relief]")).toBeChecked();
  await page
    .locator("#mapViewSwitcher")
    .getByText("Atlas", { exact: true })
    .click();
  await expect(page.locator("input[value=atlas]")).toBeChecked();
  await page.locator("#placesToggle").click();
  await page.locator("#placeOrderSelect").selectOption("name");
  const first = page.locator("#placeList [data-place]").first();
  const name = await first.locator(".place-row-copy strong").innerText();
  expect(name).toMatch(/^A/);
  await first.click();
  await page.locator("#mobilePlaceSummary").click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText(name);
  await page.goBack();
  await expect(page.locator("#detailCard")).toBeHidden();
  await expect(page.locator("#mobilePlaceSummary")).toBeVisible();
});

test("A failed style can be retried without losing the selected place", async ({
  page,
}) => {
  await page.route("**/__fixtures/style.json", (r) => r.abort(), { times: 1 });
  await page.goto("/");
  await page
    .locator(".index-entry")
    .filter({ hasText: "Egypt" })
    .first()
    .click();
  await expect(page.locator("#detailFocusButton")).toHaveText("Browse places");
  await page.locator("#retryMapButton").click();
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled({
    timeout: 15000,
  });
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Egypt");
  await expect(page.locator("#detailFocusButton")).toHaveText("Show on map");
});

test("Phone reader and source details pass automated accessibility checks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/__fixtures/style.json", (r) => r.abort());
  await page.goto("/");
  await page.locator(".index-entry").first().click();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  async function scan() {
    const failures = await page.evaluate(async () => {
      const result = await axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      });
      return result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((n) => n.target),
      }));
    });
    expect(failures).toEqual([]);
  }
  await scan();
  await page.getByRole("button", { name: "All 955 references" }).click();
  await page.locator("#referenceBookSelect").selectOption("Acts");
  await scan();
  await expect(page.locator(".reference-book")).toHaveCount(1);
  await page.getByRole("button", { name: "Close details" }).click();
  await page.locator("#aboutToggle").click();
  await page.getByText("Snapshot details").click();
  await expect(page.getByText("7eb18a5ee62f")).toBeVisible();
  await scan();
});

test("Loading and failed data keep controls disabled until a successful retry", async ({
  page,
}) => {
  let failRequest!: () => void;
  const waiting = new Promise<void>((resolve) => {
    failRequest = resolve;
  });
  await page.route(
    "**/data/openbible-places.json",
    async (route) => {
      await waiting;
      await route.abort();
    },
    { times: 1 },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Preparing the atlas…")).toBeVisible();
  await expect(page.locator("#searchInput")).toBeDisabled();
  await expect(page.locator("#routePickerButton")).toBeDisabled();
  failRequest();
  await expect(page.getByText("Place data unavailable")).toBeVisible();
  await expect(page.locator("#filterToggle")).toBeDisabled();
  await page.locator("#retryMapButton").click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Jerusalem");
  await expect(page.locator("#searchInput")).toBeEnabled();
  await expect(page.locator("#routePickerButton")).toBeEnabled();
});

test("A single passage is readable directly from the phone overview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/?place=aea17b7");
  const summary = page.locator("#mobilePlaceSummary");
  await expect(summary).toContainText("High confidence · 1 verse");
  await summary.click();
  const panel = page.locator("#detailCard");
  await expect(panel).toContainText("Abana");
  await expect(panel).toContainText("Barada River");
  await expect(panel.locator("a")).toHaveCount(1);
  await expect(panel.locator("a")).toHaveAttribute(
    "href",
    /biblegateway.*2%20Kings%205%3A12/,
  );
  await expect(panel.getByRole("tab")).toHaveCount(0);
  await expect(panel.locator("#detailFocusButton span")).toBeVisible();
  await panel.getByRole("button", { name: "Show on map: Abana" }).click();
  await expect(summary).toHaveAttribute("aria-expanded", "false");
});

test("Short lists read in full on the overview and historical places need no empty controls", async ({
  page,
}) => {
  await page.goto("/?place=aa8275b");
  const panel = page.locator("#detailCard");
  await expect(panel.locator(".place-context a")).toHaveCount(5);
  await expect(
    panel.getByRole("button", { name: /All .* references/ }),
  ).toHaveCount(0);
  await page.goto("/?place=a6d9af3");
  await expect(panel.locator(".place-context a")).toHaveCount(12);
  await page.goto("/?place=a282dce");
  await expect(panel.locator(".place-context a")).toHaveCount(2);
  await expect(
    panel.getByRole("button", { name: "All 13 references" }),
  ).toBeVisible();
  await page.goto("/?place=a818a40");
  await expect(panel).toContainText("No verse references");
  await expect(
    panel.getByRole("button", { name: /All .* references/ }),
  ).toHaveCount(0);
  await expect(
    panel.getByRole("button", { name: "About this location" }),
  ).toBeVisible();
});

test.describe("Mobile place sheet", () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true });

  test("Drag the grip to read, scroll, and return to the same map", async ({
    page,
  }) => {
    await page.goto("/?place=a15257a");
    await page.addStyleTag({
      content: ":root { --safe-top: 59px; --safe-bottom: 34px; }",
    });
    const summary = page.locator("#mobilePlaceSummary");
    const sheet = page.getByRole("dialog", { name: "Jerusalem" });
    await expect(summary).toBeVisible();
    await expect(page.locator("#zoomIn")).toBeEnabled();
    const header = await page.locator(".atlas-bar").boundingBox();
    for (const selector of ["#placesToggle", "#mapViewSwitcher"]) {
      const control = await page.locator(selector).boundingBox();
      expect(control!.y).toBeGreaterThan(header!.y + header!.height);
    }

    // Exercise native touch scrolling and the drawer's touch arbitration.
    const session = await page.context().newCDPSession(page);
    async function swipe(y: number, distance: number) {
      const x = 201;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      for (let i = 1; i <= 12; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x, y: y + (distance * i) / 12 }],
        });
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    const top = (await summary.boundingBox())!.y;
    await swipe(top + 6, -9);
    await expect(summary).toBeVisible();
    await expect(page).toHaveURL(/place=a15257a/);
    await swipe(top + 12, -510);
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("#detailFocusButton")).toBeInViewport({
      ratio: 1,
    });
    const action = await sheet.locator("#detailFocusButton").boundingBox();
    expect(action!.y + action!.height).toBeLessThan(874 - 34);
    await sheet.getByRole("button", { name: "All 955 references" }).tap();
    const reader = page.locator("#detailCard");
    await swipe(620, -280);
    await expect
      .poll(() => reader.evaluate((node) => node.scrollTop))
      .toBeGreaterThan(0);
    await expect(sheet).toBeVisible();
    await swipe((await sheet.boundingBox())!.y + 18, 510);
    await expect(sheet).toBeHidden();
    await expect(summary).toBeFocused();
    await expect(page).toHaveURL(/place=a15257a.*tab=references/);
    await expect(page.locator("#placesToggle")).toBeEnabled();
  });

  test("Forward restores the reading position and resizing keeps one reader", async ({
    page,
  }) => {
    await page.goto("/?place=a15257a");
    const summary = page.locator("#mobilePlaceSummary");
    await summary.tap();
    await page.getByRole("button", { name: "All 955 references" }).tap();
    const reader = page.locator("#detailCard");
    await reader.evaluate((node) => {
      node.scrollTop = 500;
    });
    await page.goBack();
    await expect(reader).toBeHidden();
    await page.goForward();
    await expect(reader).toBeVisible();
    await expect
      .poll(() => reader.evaluate((node) => node.scrollTop))
      .toBe(500);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("#inspectorPanel > #detailCard")).toBeVisible();
    await expect(reader).toHaveCount(1);
    await expect(page.locator(".place-sheet-portal")).toHaveCount(0);
    await expect(page.locator("#referenceBookSelect")).toBeVisible();
    await expect
      .poll(() => reader.evaluate((node) => node.scrollTop))
      .toBe(500);
    // Let the browser dispatch the desktop scroll before the phone layout
    // hides the panel and resets its scrollTop.
    await reader.evaluate(
      (node) =>
        new Promise<void>((resolve) => {
          node.addEventListener("scroll", () => resolve(), { once: true });
          node.scrollTop = 300;
        }),
    );
    await page.setViewportSize({ width: 402, height: 874 });
    await summary.tap();
    await expect
      .poll(() => reader.evaluate((node) => node.scrollTop))
      .toBe(300);
  });
});
